const ars = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const plain = new Intl.NumberFormat("es-AR");

/** 32700 → "$32.700" */
export function formatARS(value: number) {
  return ars.format(Math.round(value)).replace(/\s/g, "");
}

/** 2140 → "2.140" */
export function formatNumber(value: number) {
  return plain.format(value);
}

/** 1 → "1 punto", 2140 → "2.140 puntos" */
export function formatPoints(value: number) {
  return `${plain.format(value)} ${Math.abs(value) === 1 ? "punto" : "puntos"}`;
}

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

/** Quita tildes y pasa a minúsculas, para buscar sin importar cómo se escriba. */
export function normalizeText(value: string) {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}
