// Lee la pestaña "Premios": los premios de la tienda de puntos, en el mismo orden que la planilla.
import { clean, findHeader, isBlankRow, parseAmount, parseYesNo, slugify, text, type SheetRow } from "./planilla";
import type { Reward, RewardIcon } from "./types";

type Field = "name" | "description" | "points" | "icon" | "publish";

const COLUMN_TITLES: Record<Field, string[]> = {
  name: ["premio", "nombre", "nombre del premio"],
  description: ["descripcion", "detalle"],
  points: ["puntos", "puntos necesarios", "costo en puntos"],
  icon: ["icono", "dibujo"],
  publish: ["publicar", "mostrar", "mostrar en la web", "en la web"],
};

// Dibujos que se pueden elegir en la columna Ícono. La lista desplegable de la planilla
// (hoja Listas) usa los nombres con mayúscula: Hueso, Camión, Cupón, Regalo, Porcentaje y Paquete.
const ICON_NAMES: Record<string, RewardIcon> = {
  hueso: "bone",
  camion: "truck",
  cupon: "ticket",
  regalo: "gift",
  porcentaje: "percent",
  paquete: "package",
};

/** Si no eligieron dibujo, se elige uno según el nombre del premio. */
function guessIcon(name: string): RewardIcon {
  const words = clean(name);
  if (words.includes("envio")) return "truck";
  if (words.includes("%")) return "percent";
  if (/\$|descuento|cupon/.test(words)) return "ticket";
  if (/snack|hueso|golosina/.test(words)) return "bone";
  if (/bolsa|alimento/.test(words)) return "package";
  return "gift";
}

export function parseRewardRows(rows: SheetRow[]): { rewards: Reward[]; warnings: string[]; hidden: number } {
  const header = findHeader(rows, COLUMN_TITLES, (columns) => columns.name !== undefined && columns.points !== undefined);
  if (!header) {
    return {
      rewards: [],
      warnings: ["No encuentro los títulos de las columnas. Tiene que haber por lo menos Premio y Puntos."],
      hidden: 0,
    };
  }

  const { headerIndex, columns } = header;
  const rewards: Reward[] = [];
  const warnings: string[] = [];
  const ids = new Set<string>();
  let hidden = 0;

  rows.slice(headerIndex + 1).forEach((row, offset) => {
    if (isBlankRow(row)) return;
    const rowNumber = headerIndex + offset + 2; // Número de fila como lo muestra Excel.
    const get = (field: Field) => (columns[field] === undefined ? null : row[columns[field]!]);
    if (parseYesNo(get("publish")) === false) {
      hidden++;
      return;
    }

    const name = text(get("name"));
    if (!name) {
      warnings.push(`Fila ${rowNumber}: falta el nombre del premio. No se publica.`);
      return;
    }
    const where = `Fila ${rowNumber} (${name})`;

    const points = parseAmount(get("points"));
    if (points === null || points < 1) {
      warnings.push(`${where}: faltan los puntos o no son un número. No se publica.`);
      return;
    }

    const iconName = text(get("icon"));
    let icon = Object.hasOwn(ICON_NAMES, clean(iconName)) ? ICON_NAMES[clean(iconName)] : undefined;
    if (!icon) {
      if (iconName) warnings.push(`${where}: no tengo el dibujo "${iconName}", así que se elige uno solo.`);
      icon = guessIcon(name);
    }

    let id = slugify(name) || `premio-${rowNumber}`;
    if (ids.has(id)) id = `${id}-${rowNumber}`;
    ids.add(id);

    rewards.push({ id, name, description: text(get("description")), points: Math.round(points), icon });
  });

  return { rewards, warnings, hidden };
}
