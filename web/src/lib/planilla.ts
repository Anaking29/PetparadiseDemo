// Convierte las filas de la planilla de productos en productos de la tienda.
// No lee archivos: recibe las filas ya leídas, así sirve igual para el Excel del proyecto,
// una planilla de Google o un archivo subido desde un panel.
import { brands } from "@/data/brands";
import { categories } from "@/data/categories";
import { normalizeText } from "./format";
import { allSpecies, speciesLabels } from "./species";
import type { Product, Species } from "./types";

export type CellValue = string | number | boolean | Date | null;
export type SheetRow = CellValue[];

export type CatalogResult = {
  products: Product[];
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
  | "listPrice"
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
  listPrice: ["precio anterior", "precio antes", "antes", "precio normal", "precio sin descuento"],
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

type Photo = { src: string; credit?: string; illustrative?: boolean; problem?: string };

/** photoFiles: las fotos de la carpeta, buscadas por su nombre en minúscula. */
function findPhoto(value: string, sku: string, photoFiles: Map<string, string>): Photo {
  const byName = (name: string) => photoFiles.get(name.toLowerCase());
  const fromFile = (file: string): Photo => ({
    src: `/productos/${encodeURIComponent(file)}`,
    illustrative: file.toLowerCase().includes(`${ILLUSTRATIVE}.`),
  });

  if (/^https?:\/\//i.test(value)) {
    try {
      const host = new URL(value).hostname;
      if (Object.hasOwn(PHOTO_HOSTS, host)) return { src: value, credit: PHOTO_HOSTS[host] };
    } catch {
      // Dirección mal escrita: se avisa más abajo.
    }
    return { src: PLACEHOLDER_PHOTO, problem: "la foto tiene que ser un archivo de la carpeta de fotos" };
  }

  if (value) {
    const file = byName(value);
    return file ? fromFile(file) : { src: PLACEHOLDER_PHOTO, problem: `no encuentro la foto "${value}" en la carpeta de fotos` };
  }

  // La foto del producto le gana a la ilustrativa: al agregarla, la otra deja de usarse sola.
  const names = [sku, `${sku}${ILLUSTRATIVE}`].flatMap((name) => PHOTO_EXTENSIONS.map((extension) => `${name}.${extension}`));
  const file = names.map(byName).find(Boolean);
  return file ? fromFile(file) : { src: PLACEHOLDER_PHOTO };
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

export function parseCatalogRows(rows: SheetRow[], options: { photoFiles: string[] }): CatalogResult {
  const found = findColumns(rows);
  if (!found) {
    throw new Error(
      "No encuentro los títulos de las columnas en la planilla de productos. Tiene que haber al menos Código, Nombre y Precio.",
    );
  }

  const { headerIndex, columns } = found;
  const photoFiles = new Map(options.photoFiles.map((file) => [file.toLowerCase(), file]));
  const products: Product[] = [];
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

    let listPrice = parseAmount(get("listPrice")) ?? undefined;
    if (listPrice !== undefined && listPrice <= price) {
      note("el precio anterior tiene que ser más alto que el precio, así que no se muestra como promoción");
      listPrice = undefined;
    }

    // Sin stock en la planilla, el producto se muestra disponible, sin decir cuántas unidades hay.
    const stock = parseAmount(get("stock"));

    const weightCell = get("weight");
    const weight = parseWeight(weightCell);
    if (weight === null && text(weightCell)) note(`el peso "${text(weightCell)}" no es un número, así que no se muestra el precio por kilo`);

    const brandName = text(get("brand"));
    const brand = brandName ? brands.find((b) => clean(b.name) === clean(brandName) || b.slug === clean(brandName)) : undefined;
    if (brandName && !brand) note(`la marca "${brandName}" todavía no está en la página, así que se publica sin marca`);

    const photo = findPhoto(text(get("image")), sku, photoFiles);
    if (photo.problem) note(photo.problem);
    if (photo.src === PLACEHOLDER_PHOTO) withoutPhoto++;

    let slug = slugify(name) || slugify(sku);
    if (slugs.has(slug)) slug = `${slug}-${slugify(sku)}`;

    skus.add(sku);
    slugs.add(slug);
    products.push({
      sku,
      slug,
      name,
      brand: brand?.slug,
      species,
      category: category.slug,
      weightKg: weight ?? undefined,
      price: Math.round(price),
      listPrice: listPrice === undefined ? undefined : Math.round(listPrice),
      stock: stock === null ? undefined : Math.max(0, Math.floor(stock)),
      image: photo.src,
      imageCredit: photo.credit,
      illustrativePhoto: photo.illustrative || undefined,
      description: text(get("description")),
      bestSeller: parseYesNo(get("bestSeller")) === true,
    });
  });

  return { products, warnings, summary: { published: products.length, hidden, withoutPhoto } };
}
