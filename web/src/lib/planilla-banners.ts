// Lee la pestaña "Banners": las diapositivas del carrusel del inicio, en el mismo orden que la planilla.
import { bannerPhoto, bannerPhotos, type BannerPhotoName } from "@/data/banners";
import { brandKey, clean, findHeader, isBlankRow, knownBrands, parseYesNo, PHOTO_HOSTS, text, type SheetRow } from "./planilla";
import type { Banner } from "./types";

type Field = "eyebrow" | "title" | "text" | "button" | "link" | "photo" | "publish";

const COLUMN_TITLES: Record<Field, string[]> = {
  eyebrow: ["titulo chico", "etiqueta", "volanta", "antetitulo"],
  title: ["titulo", "titulo grande"],
  text: ["texto", "descripcion", "bajada"],
  button: ["boton", "texto del boton"],
  link: ["enlace", "link", "lleva a", "a donde lleva"],
  photo: ["foto", "imagen"],
  publish: ["publicar", "mostrar", "mostrar en la web", "en la web"],
};

// Secciones de la página que se pueden poner en la columna Enlace, por nombre.
const SECTIONS: Record<string, string> = {
  inicio: "/",
  perros: "/perros",
  perro: "/perros",
  gatos: "/gatos",
  gato: "/gatos",
  "otras mascotas": "/otras-mascotas",
  aves: "/otras-mascotas/aves",
  "conejos y roedores": "/otras-mascotas/conejos-y-roedores",
  marcas: "/marcas",
  promociones: "/promociones",
  promocion: "/promociones",
  promos: "/promociones",
  ofertas: "/promociones",
  puntos: "/puntos",
  "tienda de puntos": "/puntos",
  premios: "/puntos",
  contacto: "/contacto",
  envios: "/contacto#envios",
  "envios y retiros": "/contacto#envios",
  "mi cuenta": "/cuenta",
  cuenta: "/cuenta",
};

/** Una sección ("Promociones"), una marca ("Dogui"), una dirección de la página ("/gatos/snacks") o una web. */
export function parseLink(raw: string, brands = knownBrands()): string | null {
  if (/^\/\S*$/.test(raw)) return raw;
  if (/^https?:\/\/\S+$/i.test(raw)) return raw;
  if (/^www\.\S+$/i.test(raw)) return `https://${raw}`;
  const name = clean(raw);
  if (Object.hasOwn(SECTIONS, name)) return SECTIONS[name];
  const brand = brands.get(brandKey(raw));
  return brand ? `/marcas/${brand.slug}` : null;
}

/** Si no eligieron foto, se usa una que vaya con el enlace del banner. */
function photoForLink(href: string | null): BannerPhotoName {
  if (href?.startsWith("/gatos")) return "gatos";
  if (href?.startsWith("/perros")) return "perros";
  if (href?.startsWith("/otras-mascotas")) return "otras mascotas";
  if (href?.startsWith("/puntos") || href?.startsWith("/cuenta")) return "puntos";
  if (href?.startsWith("/contacto")) return "local";
  return "promos";
}

function parsePhoto(raw: string, href: string | null): { image: string; imagePosition?: string; problem?: string } {
  const fallback = bannerPhoto(photoForLink(href));
  const names = Object.values(bannerPhotos).map((photo) => photo.label).join(", ");
  if (/^https?:\/\//i.test(raw)) {
    try {
      if (Object.hasOwn(PHOTO_HOSTS, new URL(raw).hostname)) return { image: raw };
    } catch {
      // Dirección mal escrita: se avisa abajo.
    }
    return { ...fallback, problem: `la foto con dirección web no se puede usar. Elegí una de la lista: ${names}` };
  }
  if (!raw) return fallback;
  const name = (Object.keys(bannerPhotos) as BannerPhotoName[]).find((key) => key === clean(raw));
  if (name) return bannerPhoto(name);
  return { ...fallback, problem: `no tengo la foto "${raw}". Elegí una de la lista: ${names}` };
}

/** brands: las marcas a las que puede llevar un banner, con las nuevas de la planilla (ver parseCatalogRows). */
export function parseBannerRows(
  rows: SheetRow[],
  brands = knownBrands(),
): { banners: Banner[]; warnings: string[]; hidden: number } {
  const header = findHeader(rows, COLUMN_TITLES, (columns) => columns.title !== undefined);
  if (!header) {
    return {
      banners: [],
      warnings: ["No encuentro los títulos de las columnas. Tiene que haber por lo menos una columna Título."],
      hidden: 0,
    };
  }

  const { headerIndex, columns } = header;
  const banners: Banner[] = [];
  const warnings: string[] = [];
  let hidden = 0;

  rows.slice(headerIndex + 1).forEach((row, offset) => {
    if (isBlankRow(row)) return;
    const rowNumber = headerIndex + offset + 2; // Número de fila como lo muestra Excel.
    const get = (field: Field) => text(columns[field] === undefined ? null : row[columns[field]!]);
    if (parseYesNo(get("publish")) === false) {
      hidden++;
      return;
    }

    const title = get("title");
    if (!title) {
      warnings.push(`Fila ${rowNumber}: falta el título. No se publica.`);
      return;
    }
    const note = (problem: string) => warnings.push(`Fila ${rowNumber} (${title}): ${problem}.`);

    const link = get("link");
    const href = link ? parseLink(link, brands) : null;
    if (link && !href) {
      note(
        `no entiendo el enlace "${link}", así que se publica sin botón. ` +
          "Poné una sección (Perros, Gatos, Marcas, Promociones, Puntos o Contacto), una marca o una dirección que empiece con /",
      );
    }
    const button = get("button");
    if (button && !link) note("el botón no tiene enlace, así que se publica sin botón");

    const photo = parsePhoto(get("photo"), href);
    if (photo.problem) note(photo.problem);

    banners.push({
      image: photo.image,
      imagePosition: photo.imagePosition,
      eyebrow: get("eyebrow"),
      title,
      text: get("text"),
      cta: href ? { label: button || "Ver más", href } : undefined,
    });
  });

  return { banners, warnings, hidden };
}
