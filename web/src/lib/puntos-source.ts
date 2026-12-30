// De dónde salen los puntos:
// - Si está la variable PUNTOS_GOOGLE_URL, del Google Sheets del local. Es privado, porque tiene DNI de clientes:
//   la página no lo puede abrir. Le pregunta al programa que tiene adentro (datos/pet-paradise.gs), que contesta solo
//   los puntos del DNI consultado.
// - Si no, en la compu, de datos/puntos-ejemplo.xlsx, con clientes inventados. En la página publicada, sin la variable,
//   los puntos están apagados.
// Los DNI que se consultan no se guardan ni aparecen en los registros.
import { statSync } from "node:fs";
import path from "node:path";
import { cacheLife, unstable_cache } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import readXlsxFile from "read-excel-file/node";
import { parseRewardRows } from "./planilla-premios";
import type { Sheet } from "./planilla-workbook";
import type { PointsAnswer, PointsProgram } from "./puntos";

const SAMPLE = path.join(process.cwd(), "datos", "puntos-ejemplo.xlsx");

const MINUTE = 60;
const DAY = 24 * 60 * MINUTE;

/** Lo que contesta el programa de la planilla (doPost en datos/pet-paradise.gs). */
type SheetAnswer = { valor?: unknown; premios?: unknown; puntos?: unknown; error?: unknown };

/** Si hay puntos para mostrar. Sin puntos, la página no los nombra en ningún lado. */
export function pointsEnabled() {
  return Boolean(getPointsUrl()) || process.env.NODE_ENV === "development";
}

/** Los premios y el valor del punto, para armar la página. null si no se pudieron leer: la consulta por DNI los trae igual. */
export async function getPointsProgram(): Promise<PointsProgram | null> {
  await keepPointsPage();
  const url = getPointsUrl();
  try {
    if (!url) return toProgram(await askSample(sampleDate()));
    // Con unstable_cache, si Google no contesta se sigue con los últimos premios que se leyeron (ver planilla-source.ts).
    const key = ["puntos", process.env.VERCEL_DEPLOYMENT_ID ?? "", url];
    return await unstable_cache(downloadProgram.bind(null, url), key, { revalidate: 5 * MINUTE })();
  } catch (error) {
    unstable_rethrow(error);
    console.warn(reason(error));
    return null;
  }
}

/** Los puntos de un DNI, siempre recién leídos: lo que se carga en el local se ve en el momento. */
export async function lookUpPoints(dni: string): Promise<PointsAnswer> {
  const url = getPointsUrl();
  const answer = url ? await askSheet(url, { dni }) : await askSample(sampleDate(), dni);
  if (typeof answer.puntos !== "number") throw new Error("La planilla de puntos no contestó cuántos puntos tiene un DNI.");
  return { ...toProgram(answer), points: Math.max(0, Math.floor(answer.puntos)) };
}

/** La página de Puntos se arma de nuevo cada 5 minutos si hay visitas, para que se vean los cambios en los premios. */
async function keepPointsPage() {
  "use cache";
  cacheLife({ stale: 5 * MINUTE, revalidate: 5 * MINUTE, expire: DAY });
}

function getPointsUrl() {
  return process.env.PUNTOS_GOOGLE_URL?.trim() || null;
}

async function downloadProgram(url: string) {
  return toProgram(await askSheet(url, {}));
}

async function askSheet(url: string, question: { dni?: string }): Promise<SheetAnswer> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      body: JSON.stringify(question),
      cache: "no-store",
      signal: AbortSignal.timeout(20_000), // El programa suele tardar entre 1 y 3 segundos.
    });
  } catch (error) {
    unstable_rethrow(error);
    throw new Error(`No pude conectarme con la planilla de puntos: ${reason(error)}`);
  }
  const answer = (await response.json().catch(() => null)) as SheetAnswer | null;
  if (!answer) {
    // En lugar de los datos llegó una página de Google, por ejemplo la de iniciar sesión.
    throw new Error(
      `La planilla de puntos no contestó (${response.status}). En Apps Script, en Implementar → Administrar ` +
        "implementaciones, tiene que ejecutarse como Yo y tener acceso cualquiera, no solo con una cuenta de Google.",
    );
  }
  if (answer.error) throw new Error(`El programa de la planilla de puntos avisa: ${answer.error}`);
  return answer;
}

function toProgram({ valor, premios }: SheetAnswer): PointsProgram {
  if (typeof valor !== "number" || !(valor > 0)) throw new Error("La planilla de puntos no dice cuánto vale el punto.");
  const { rewards, warnings } = parseRewardRows(Array.isArray(premios) ? premios : []);
  for (const warning of warnings) console.warn(`Planilla de puntos, Premios: ${warning}`);
  return { pesosPerPoint: valor, rewards };
}

function sampleDate() {
  return statSync(SAMPLE).mtimeMs;
}

/** Contesta como el programa de la planilla, con los datos de ejemplo. */
async function askSample(modified: number, dni?: string): Promise<SheetAnswer> {
  "use cache";
  cacheLife("minutes");
  void modified; // Solo sirve para la clave del caché: si se guarda la planilla, se vuelve a leer.
  const sheets = (await readXlsxFile(SAMPLE)) as Sheet[];
  const rows = (tab: string) => sheets.find(({ sheet }) => sheet === tab)?.data ?? [];
  const today = new Date();
  const values = rows("Valor del punto").filter(([from]) => from instanceof Date && from <= today);
  // Columnas de "Cargar puntos": DNI, Pagó, Premio y Puntos.
  const earned = rows("Cargar puntos").filter((row) => String(row[0]) === dni);
  return {
    valor: values.at(-1)?.[1],
    premios: rows("Premios"),
    puntos: earned.reduce((total, row) => total + Number(row[3]), 0),
  };
}

function reason(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}
