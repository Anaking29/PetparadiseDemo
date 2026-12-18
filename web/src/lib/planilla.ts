// Convierte las filas de la planilla de productos en productos de la tienda.
// No lee archivos: recibe las filas ya leídas, así sirve igual para el Excel del proyecto,
// una planilla de Google o un archivo subido desde un panel.
import { brands } from "@/data/brands";
import { categories } from "@/data/categories";
import { argentinaToday, isoDate, monthFromName } from "./dates";
import { normalizeText } from "./format";
import { driveFileId } from "./google-drive";
import { allSpecies, speciesLabels } from "./species";
import type { Product, ProductBrand, Species } from "./types";

export type CellValue = string | number | boolean | Date | null;
export type SheetRow = CellValue[];

export type CatalogResult = {
  products: Product[];
  /** Las marcas que conoce la página y las nuevas de la planilla, por su brandKey. */
  brands: Map<string, ProductBrand>;
  /** Las fotos de Google Drive: de su dirección en la página ("/fotos/...") a su código de Drive. */
  drivePhotos: Record<string, string>;
  /** Problemas de filas puntuales: esas filas no se publican, o se publican sin el dato con problemas. */
  warnings: string[];
  summary: { published: number; hidden: number; withoutPhoto: number };
};

export const PLACEHOLDER_PHOTO = "/sin-foto.svg";

// Sitios desde los que se aceptan fotos con dirección web. Tienen que coincidir con
// images.remotePatterns de next.config.ts.
export const PHOTO_HOSTS: Record<string, string> = {
  "images.unsplash.com": "Unsplash",
  "images.openpetfoodfacts.org": "Open Pet Food Facts (CC BY-SA)",
};
const PHOTO_EXTENSIONS = ["jpg", "jpeg", "png", "webp", "avif"];
// Las fotos que no son del producto sino de algo parecido llevan esto en el nombre (PER-0372.ilustrativa.webp).
const ILLUSTRATIVE = ".ilustrativa";

type Field =
  | "sku"
  | "name"
  | "brand"
  | "species"
  | "category"
  | "weight"
  | "price"
  | "promoPrice"
  | "promoFrom"
  | "promoUntil"
  | "stock"
  | "image"
  | "description"
  | "bestSeller"
  | "publish";

// Títulos de columna que se aceptan para cada dato, escritos sin tildes y en minúscula.
// Así la planilla del local puede tener sus propios títulos sin cambiar el código.
const COLUMN_TITLES: Record<Field, string[]> = {
  sku: ["codigo", "cod", "sku", "codigo de producto", "cod producto"],
  name: ["nombre", "producto", "nombre del producto"],
  brand: ["marca"],
  species: ["animal", "especie", "mascota"],
  category: ["categoria", "rubro", "familia", "seccion"],
  weight: ["peso (kg)", "peso", "peso kg", "kg", "kilos"],
  price: ["precio", "precio de venta", "precio venta", "pvp", "precio final", "precio al publico"],
  promoPrice: ["precio promo", "precio de promo", "precio promocion", "precio de promocion", "precio oferta", "precio de oferta"],
  promoFrom: ["promo desde", "oferta desde", "promocion desde"],
  promoUntil: ["promo hasta", "oferta hasta", "promocion hasta"],
  stock: ["stock", "cantidad", "existencia", "existencias", "unidades"],
  image: ["foto", "imagen", "foto (archivo)"],
  description: ["descripcion", "detalle"],
  bestSeller: ["mas vendido", "mas vendidos", "destacado"],
  publish: ["publicar", "mostrar en la web", "en la web", "publicado"],
};

const SPECIES_NAMES: Record<Species, string[]> = {
  perros: ["perro", "perros", "canino", "caninos"],
  gatos: ["gato", "gatos", "felino", "felinos"],
  "otras-mascotas": [
    "otras mascotas", "otra mascota", "otras", "otros", "otro", "otra",
    "aves", "ave", "pajaros", "pajaro", "conejo", "conejos", "roedor", "roedores", "granja",
  ],
};

const CATEGORY_NAMES: Record<string, string[]> = {
  "alimento-seco": ["seco", "alimento", "alimentos", "balanceado", "balanceados", "alimento balanceado"],
  "alimento-humedo": ["humedo", "lata", "latas", "pouch", "pouches", "sobres"],
  snacks: ["snacks", "snack", "premios", "golosinas"],
  juguetes: ["juguete"],
  accesorios: ["accesorio", "cama", "camas", "correas", "collares", "comederos", "rascadores"],
  sanitarios: ["piedras", "sanitario", "arena", "higiene", "bandejas"],
  antiparasitarios: ["antiparasitario", "pipeta", "pipetas", "antipulgas", "farmacia"],
  aves: ["ave", "pajaros", "pajaro"],
  "conejos-y-roedores": ["conejos", "conejo", "roedores", "roedor"],
  granja: ["granja", "gallinas"],
};

// Lo que se suele poner en la columna Marca cuando el producto no tiene.
const NO_BRAND = ["sin marca", "ninguna", "no", "no tiene", "generico", "generica", "otra", "otras", "varias"];

const YES = ["si", "s", "x", "1", "true", "verdadero"];
const NO = ["no", "n", "0", "false", "falso"];

// Las funciones que siguen (exportadas) las usan también las otras pestañas de la planilla.

/** Sin tildes, en minúscula y sin ":" ni "*" al final: para comparar títulos y opciones. */
export function clean(value: string) {
  return normalizeText(value).replace(/\s+/g, " ").replace(/[:*]+$/, "");
}

export function text(value: CellValue | undefined) {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "boolean") return value ? "Sí" : "No";
  return String(value).trim();
}

/**
 * Un precio o un monto menor está mal escrito, y es mejor no publicarlo. La planilla de Google usa los números como en
 * Estados Unidos: si alguien escribe 53.300, queda guardado 53,3 y la página mostraría $53. El producto más barato del
 * local cuesta $500 (16/12/2026).
 */
export const MIN_AMOUNT = 500;

/** Lee montos como 38900, "38.900", "$ 38.900,50" o "38900.5". */
export function parseAmount(value: CellValue | undefined): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  let raw = text(value).replace(/\$|\s|ars/gi, "");
  if (!raw) return null;
  if (raw.includes(",")) raw = raw.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(raw)) raw = raw.replace(/\./g, "");
  const amount = Number(raw);
  return Number.isFinite(amount) ? amount : null;
}

/** Lee pesos como 15, "15 kg", "1,5" o "500 g" (en kilos). */
function parseWeight(value: CellValue | undefined): number | null {
  if (typeof value === "number") return value > 0 ? value : null;
  const match = text(value).toLowerCase().match(/^([\d.,]+)\s*(kg|kgs|kilos?|g|gr|grs|gramos)?$/);
  if (!match) return null;
  const amount = parseAmount(match[1]);
  if (amount === null || amount <= 0) return null;
  return match[2]?.startsWith("g") ? amount / 1000 : amount;
}

/**
 * Una fecha de la planilla, como "2026-12-31", o null si no se entiende. Acepta 31/12/2026, 31/12/26, 31-12-2026,
 * 31.12.2026, 2026-12-31, "31 de diciembre de 2026", "31 dic" y las celdas guardadas como fecha. Sin el año, toma el
 * más cercano a hoy (today, como "2026-12-17"): el 5/1 escrito en diciembre es el de enero que viene.
 * Las columnas de fechas van con formato de texto en la planilla: la de Google usa las fechas como en Estados Unidos
 * (mes/día) y, si las convirtiera, el 5/1 quedaría como 1 de mayo.
 */
export function parseDate(value: CellValue | undefined, today: string): string | null {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.toISOString().slice(0, 10);
  // Una fecha guardada como número de Excel: los días desde el 30/12/1899 (46000 es el 9/12/2025).
  if (typeof value === "number") {
    if (!Number.isInteger(value) || value < 40000 || value > 80000) return null;
    return new Date((value - 25569) * 86_400_000).toISOString().slice(0, 10);
  }
  const raw = clean(text(value));
  const iso = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (iso) return isoDate(Number(iso[1]), Number(iso[2]), Number(iso[3]));

  const numbers = raw.match(/^(\d{1,2})\s*[/.-]\s*(\d{1,2})(?:\s*[/.-]\s*(\d{4}|\d{2}))?$/);
  const words = raw.match(/^(?:[a-z]+,?\s+)?(\d{1,2})\s+(?:de\s+)?([a-z]+)\.?(?:\s+(?:del?\s+)?(\d{4}))?$/);
  const match = numbers ?? words;
  if (!match) return null;
  const day = Number(match[1]);
  const month = numbers ? Number(match[2]) : monthFromName(match[2]);
  if (month === null) return null;
  if (match[3]) return isoDate(match[3].length === 2 ? 2000 + Number(match[3]) : Number(match[3]), month, day);

  const todayYear = Number(today.slice(0, 4));
  const distance = (date: string) => Math.abs(Date.parse(date) - Date.parse(today));
  const candidates = [todayYear - 1, todayYear, todayYear + 1]
    .map((candidate) => isoDate(candidate, month, day))
    .filter((date): date is string => date !== null);
  return candidates.length === 0 ? null : candidates.reduce((best, date) => (distance(date) < distance(best) ? date : best));
}

export function parseYesNo(value: CellValue | undefined): boolean | null {
  if (typeof value === "boolean") return value;
  const raw = clean(text(value));
  if (YES.includes(raw)) return true;
  if (NO.includes(raw)) return false;
  return null;
}

/** "Perro", "Gato", "Otras mascotas" o varias juntas: "Perro y gato", "Perro, Gato". */
function parseSpecies(value: CellValue | undefined): Species[] | null {
  const raw = clean(text(value));
  const names = Object.keys(SPECIES_NAMES) as Species[];
  const whole = names.find((species) => SPECIES_NAMES[species].includes(raw));
  if (whole) return [whole];
  const parts = raw.split(/\s+y\s+|\s*[,/+]\s*/).filter(Boolean);
  const found = parts.map((part) => names.find((species) => SPECIES_NAMES[species].includes(part)));
  if (parts.length === 0 || found.some((species) => species === undefined)) return null;
  return allSpecies.filter((species) => found.includes(species));
}

/** La categoría tiene que existir para todas las mascotas del producto. */
function parseCategory(value: CellValue | undefined, species: Species[]) {
  const raw = clean(text(value));
  const category = categories.find(
    (c) => c.slug === raw || clean(c.name) === raw || (CATEGORY_NAMES[c.slug] ?? []).includes(raw),
  );
  return category && species.every((s) => category.species.includes(s)) ? category : null;
}

function speciesText(species: Species[]) {
  return species.map((s) => speciesLabels[s].toLowerCase()).join(" y ");
}

export function slugify(value: string) {
  return normalizeText(value)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Para reconocer una marca aunque la escriban distinto: "Pro Plan", "ProPlan" y "PRO-PLAN" son la misma. */
export function brandKey(name: string) {
  return slugify(name).replaceAll("-", "");
}

/** Las marcas que ya conoce la página (data/brands.ts), por su brandKey. */
export function knownBrands() {
  const found = new Map<string, ProductBrand>();
  for (const { slug, name } of brands) {
    found.set(brandKey(slug), { slug, name });
    found.set(brandKey(name), { slug, name });
  }
  return found;
}

/** La marca de un producto. Si es nueva se suma a found, con el nombre como lo escribieron la primera vez. */
function findBrand(value: string, found: Map<string, ProductBrand>) {
  const key = brandKey(value);
  if (!key || NO_BRAND.includes(clean(value))) return undefined;
  if (!found.has(key)) found.set(key, { slug: slugify(value), name: value.replace(/\s+/g, " ") });
  return found.get(key);
}

type Photo = { src: string; credit?: string; illustrative?: boolean; driveId?: string; problem?: string };

/**
 * El archivo de una foto de la página, sacado de su enlace (https://.../productos/PER-0001.webp). Vale con cualquier
 * dirección: así los enlaces de la planilla siguen sirviendo cuando la página se mude a la definitiva.
 */
function pagePhotoFile(link: string) {
  try {
    return decodeURIComponent(new URL(link).pathname).match(/^\/productos\/([^/]+)$/)?.[1];
  } catch {
    return undefined; // No es un enlace.
  }
}

/** photoFiles: las fotos de la carpeta, buscadas por su nombre en minúscula. */
function findPhoto(value: string, sku: string, photoFiles: Map<string, string>): Photo {
  const byName = (name: string) => photoFiles.get(name.toLowerCase());
  const fromFile = (file: string): Photo => ({
    src: `/productos/${encodeURIComponent(file)}`,
    illustrative: file.toLowerCase().includes(`${ILLUSTRATIVE}.`),
  });

  // La foto del producto le gana a la ilustrativa: al agregarla, la otra deja de usarse sola.
  const ownNames = [sku, `${sku}${ILLUSTRATIVE}`].flatMap((name) => PHOTO_EXTENSIONS.map((extension) => `${name}.${extension}`));
  const pageFile = pagePhotoFile(value);
  // El enlace de la foto que ya tiene el producto es lo mismo que dejar la celda vacía.
  if (!value || (pageFile && ownNames.some((name) => name.toLowerCase() === pageFile.toLowerCase()))) {
    const file = ownNames.map(byName).find(Boolean);
    return file ? fromFile(file) : { src: PLACEHOLDER_PHOTO };
  }

  if (!pageFile && /^https?:\/\//i.test(value)) {
    // La página la muestra desde app/fotos/[foto]/route.ts. El final del código cambia el nombre cuando cambian la
    // foto, así nadie sigue viendo la anterior.
    const driveId = driveFileId(value);
    if (driveId) return { src: `/fotos/${slugify(sku)}-${driveId.slice(-8)}.webp`, driveId };
    try {
      const host = new URL(value).hostname;
      if (Object.hasOwn(PHOTO_HOSTS, host)) return { src: value, credit: PHOTO_HOSTS[host] };
    } catch {
      // Dirección mal escrita: se avisa más abajo.
    }
    return {
      src: PLACEHOLDER_PHOTO,
      problem: value.includes("drive.google.com")
        ? "el enlace de la foto no es de una foto de Google Drive (¿es el de la carpeta?)"
        : "la foto tiene que ser un enlace de Google Drive o un archivo de la carpeta de fotos",
    };
  }

  const name = pageFile ?? value;
  const file = byName(name);
  return file ? fromFile(file) : { src: PLACEHOLDER_PHOTO, problem: `no encuentro la foto "${name}" en la carpeta de fotos` };
}

export function isBlankRow(row: SheetRow) {
  return row.every((cell) => text(cell) === "");
}

/**
 * Busca la fila de títulos entre las primeras filas (puede haber un título o notas arriba).
 * titles: los títulos que se aceptan para cada dato, sin tildes y en minúscula.
 * isComplete: si en esa fila están las columnas que hacen falta.
 */
export function findHeader<F extends string>(
  rows: SheetRow[],
  titles: Record<F, string[]>,
  isComplete: (columns: Partial<Record<F, number>>) => boolean,
) {
  for (let index = 0; index < Math.min(rows.length, 10); index++) {
    const columns: Partial<Record<F, number>> = {};
    rows[index].forEach((cell, column) => {
      const title = clean(text(cell));
      const field = (Object.keys(titles) as F[]).find((f) => titles[f].includes(title));
      if (field && columns[field] === undefined) columns[field] = column;
    });
    if (isComplete(columns)) return { headerIndex: index, columns };
  }
  return null;
}

function findColumns(rows: SheetRow[]) {
  return findHeader(rows, COLUMN_TITLES, (columns) => {
    // Muchas planillas usan "Descripción" como nombre del producto.
    if (columns.name === undefined && columns.description !== undefined) {
      columns.name = columns.description;
      delete columns.description;
    }
    return columns.sku !== undefined && columns.name !== undefined && columns.price !== undefined;
  });
}

/**
 * El precio y la promo de un producto. Entre Promo desde y Promo hasta (los dos días incluidos, en hora de la Argentina)
 * se cobra el precio promo y el de siempre se muestra tachado. Antes y después vale el de siempre: las promos empiezan y
 * terminan solas, sin tocar la planilla. Promo hasta es obligatoria: la ley de defensa del consumidor (24.240, art. 7)
 * pide que una oferta diga hasta cuándo vale. Sin Promo desde, vale desde que se carga.
 */
function parsePromo(
  price: number,
  cells: { promoPrice: CellValue | undefined; from: CellValue | undefined; until: CellValue | undefined },
  today: string,
  note: (problem: string) => void,
): Pick<Product, "price" | "listPrice" | "promo"> {
  const regular = { price: Math.round(price) };
  const promoText = text(cells.promoPrice);
  if (!promoText) return regular;

  const promoPrice = parseAmount(cells.promoPrice);
  if (promoPrice === null) {
    note(`el precio promo "${promoText}" no es un número, así que no se muestra la promo`);
    return regular;
  }
  if (promoPrice < MIN_AMOUNT) {
    note(`el precio promo ${promoPrice} es muy bajo, así que no se muestra la promo. Va sin puntos ni comas, por ejemplo 48000`);
    return regular;
  }
  if (Math.round(promoPrice) >= Math.round(price)) {
    note("el precio promo tiene que ser más bajo que el precio, así que no se muestra la promo");
    return regular;
  }

  const untilText = text(cells.until);
  const until = parseDate(cells.until, today);
  if (!until) {
    note(
      untilText
        ? `no entiendo la fecha de Promo hasta ("${untilText}"), así que no se muestra la promo. Escribila así: 31/12/2026`
        : "falta la fecha de Promo hasta (el último día de la promo), así que no se muestra la promo",
    );
    return regular;
  }
  const fromText = text(cells.from);
  const from = fromText ? parseDate(cells.from, today) : undefined;
  if (from === null) {
    note(`no entiendo la fecha de Promo desde ("${fromText}"), así que no se muestra la promo. Escribila así: 20/12/2026`);
    return regular;
  }
  if (from && from > until) {
    note("la fecha de Promo desde es posterior a la de Promo hasta, así que no se muestra la promo");
    return regular;
  }

  // Todavía no empezó o ya terminó: sin aviso, porque es lo normal.
  if ((from && today < from) || today > until) return regular;
  return { price: Math.round(promoPrice), listPrice: Math.round(price), promo: { from, until } };
}

export function parseCatalogRows(rows: SheetRow[], options: { photoFiles: string[]; today?: string }): CatalogResult {
  const found = findColumns(rows);
  if (!found) {
    throw new Error(
      "No encuentro los títulos de las columnas en la planilla de productos. Tiene que haber al menos Código, Nombre y Precio.",
    );
  }

  const { headerIndex, columns } = found;
  // Con "use cache", la fecha queda guardada con los datos: planilla-source.ts los vuelve a leer al cambiar el día.
  const today = options.today ?? argentinaToday();
  const photoFiles = new Map(options.photoFiles.map((file) => [file.toLowerCase(), file]));
  const products: Product[] = [];
  const brandsFound = knownBrands();
  const drivePhotos: Record<string, string> = {};
  const warnings: string[] = [];
  const skus = new Set<string>();
  const slugs = new Set<string>();
  let hidden = 0;
  let withoutPhoto = 0;

  rows.slice(headerIndex + 1).forEach((row, offset) => {
    const rowNumber = headerIndex + offset + 2; // Número de fila como lo muestra Excel.
    const get = (field: Field) => (columns[field] === undefined ? null : row[columns[field]!]);
    if (isBlankRow(row)) return;
    if (parseYesNo(get("publish")) === false) {
      hidden++;
      return;
    }

    const sku = text(get("sku"));
    const where = sku ? `Fila ${rowNumber} (${sku})` : `Fila ${rowNumber}`;
    const skip = (problem: string) => warnings.push(`${where}: ${problem}. No se publica.`);
    const note = (problem: string) => warnings.push(`${where}: ${problem}.`);

    if (!sku) return skip("falta el código");
    if (skus.has(sku)) return skip("el código está repetido");

    const name = text(get("name"));
    if (!name) return skip("falta el nombre");

    const species = parseSpecies(get("species"));
    if (!species) {
      return skip(`el animal tiene que ser Perro, Gato, Perro y gato u Otras mascotas (dice "${text(get("species"))}")`);
    }

    const category = parseCategory(get("category"), species);
    if (!category) {
      const options = categories.filter((c) => species.every((s) => c.species.includes(s))).map((c) => c.name);
      // Por ejemplo "Perro y aves": ninguna categoría es de las dos secciones.
      if (options.length === 0) return skip(`ninguna categoría es a la vez para ${speciesText(species)}: elegí un solo animal`);
      return skip(
        `la categoría "${text(get("category"))}" no existe para ${speciesText(species)}. Puede ser: ${options.join(", ")}`,
      );
    }

    const price = parseAmount(get("price"));
    if (price === null || price <= 0) return skip("falta el precio o no es un número");
    if (price < MIN_AMOUNT) return skip(`el precio ${price} es muy bajo. Va sin puntos ni comas, por ejemplo 53300`);

    const prices = parsePromo(
      price,
      { promoPrice: get("promoPrice"), from: get("promoFrom"), until: get("promoUntil") },
      today,
      note,
    );

    // Sin stock en la planilla, el producto se muestra disponible, sin decir cuántas unidades hay.
    const stock = parseAmount(get("stock"));

    const weightCell = get("weight");
    const weight = parseWeight(weightCell);
    if (weight === null && text(weightCell)) note(`el peso "${text(weightCell)}" no es un número, así que no se muestra el precio por kilo`);

    const photo = findPhoto(text(get("image")), sku, photoFiles);
    if (photo.problem) note(photo.problem);
    if (photo.src === PLACEHOLDER_PHOTO) withoutPhoto++;
    if (photo.driveId) drivePhotos[photo.src] = photo.driveId;

    let slug = slugify(name) || slugify(sku);
    if (slugs.has(slug)) slug = `${slug}-${slugify(sku)}`;

    skus.add(sku);
    slugs.add(slug);
    products.push({
      sku,
      slug,
      name,
      brand: findBrand(text(get("brand")), brandsFound),
      species,
      category: category.slug,
      weightKg: weight ?? undefined,
      ...prices,
      stock: stock === null ? undefined : Math.max(0, Math.floor(stock)),
      image: photo.src,
      imageCredit: photo.credit,
      illustrativePhoto: photo.illustrative || undefined,
      description: text(get("description")),
      bestSeller: parseYesNo(get("bestSeller")) === true,
    });
  });

  return {
    products,
    brands: brandsFound,
    drivePhotos,
    warnings,
    summary: { published: products.length, hidden, withoutPhoto },
  };
}
