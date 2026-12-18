// Fechas de las promos. Se manejan como texto "AAAA-MM-DD", sin hora: así el día no depende del huso horario
// de la computadora ni del servidor (en Vercel, por ejemplo, es el de Londres). Se pueden usar en el servidor
// y en el navegador: los nombres de los días y los meses van escritos acá para que salgan igual en los dos.

const ARGENTINA = "America/Argentina/Buenos_Aires";

const WEEKDAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MONTHS = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

/** El día de hoy en la Argentina, como "2026-12-31". */
export function argentinaToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: ARGENTINA, year: "numeric", month: "2-digit", day: "2-digit" })
    .formatToParts(now)
    .reduce<Record<string, string>>((found, part) => ({ ...found, [part.type]: part.value }), {});
  return `${parts.year}-${parts.month}-${parts.day}`;
}

/** "2026-12-31" a partir del año, el mes (1 a 12) y el día. null si ese día no existe (por ejemplo, 31/4). */
export function isoDate(year: number, month: number, day: number) {
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date.toISOString().slice(0, 10);
}

function dateParts(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return { year, month, day, weekday: new Date(Date.UTC(year, month - 1, day)).getUTCDay() };
}

/** "31/12", o "31/12/2026" con el año. */
export function shortDate(iso: string, withYear = false) {
  const { year, month, day } = dateParts(iso);
  return withYear ? `${day}/${month}/${year}` : `${day}/${month}`;
}

/** "jueves 31 de diciembre". */
export function longDate(iso: string) {
  const { month, day, weekday } = dateParts(iso);
  return `${WEEKDAYS[weekday]} ${day} de ${MONTHS[month - 1]}`;
}

/** El número de un mes escrito con letras, en minúscula: "diciembre" o "dic" (de 3 letras en adelante). null si no es un mes. */
export function monthFromName(name: string) {
  if (name.length < 3) return null;
  if (name.startsWith("set")) return 9; // "set" y "setiembre" también se usan para septiembre.
  const index = MONTHS.findIndex((month) => month.startsWith(name));
  return index === -1 ? null : index + 1;
}
