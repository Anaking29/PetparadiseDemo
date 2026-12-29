// De dónde sale la planilla:
// - Si está la variable PLANILLA_GOOGLE_URL (el enlace de la planilla de Google, o el de su programa si es privada),
//   la página lee esa planilla. En cada visita se fija si cambió, como mucho una vez por minuto, y si cambió
//   vuelve a armar las páginas (app/api/planilla/route.ts).
// - Si no, lee el archivo datos/productos.xlsx del proyecto (sirve para probar en la compu).
// Leer las pestañas (planilla-workbook.ts) y el resto de la página no cambia según de dónde salga.
import { readdirSync, statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { gunzipSync, gzipSync } from "node:zlib";
import { cacheLife, cacheTag, unstable_cache } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { cache } from "react";
import readXlsxFile from "read-excel-file/node";
import { isSheetProgram, toDownloadUrl } from "./google-sheets";
import { parsePlanilla, type PlanillaData, type Sheet } from "./planilla-workbook";
import { pointsEnabled } from "./puntos-source";

// Next.js corre desde la carpeta del proyecto (web), así que las rutas se arman desde ahí.
const PLANILLA = path.join(process.cwd(), "datos", "productos.xlsx");
const PHOTOS_DIR = path.join(process.cwd(), "public", "productos");

const MINUTE = 60;
const DAY = 24 * 60 * MINUTE;

/** version cambia cuando cambia algo que se ve en la página. */
type GooglePlanilla = PlanillaData & { version: string };

// Se guarda en globalThis porque en desarrollo cada página tiene su propia copia de este archivo.
const memory = globalThis as typeof globalThis & {
  /** Versión de la planilla cuyo resumen ya se mostró en la terminal. */
  __planillaLogged?: string;
  /** Último problema que se mostró en la terminal, para no repetirlo en cada visita. */
  __planillaProblem?: string;
};

/** La planilla entera. Se lee una sola vez por visita, aunque la pidan varias partes de la página. */
export const loadPlanilla = cache(async (): Promise<PlanillaData | GooglePlanilla> => {
  const photos = listPhotos();
  const googleUrl = getGoogleUrl();
  if (googleUrl) {
    const data = await savedGooglePlanilla(googleUrl, photos, DAY);
    await keepPage(data.version);
    logSummary(`google:${fingerprint(data)}`, "planilla de Google", data);
    return data;
  }

  let modified: number;
  try {
    modified = statSync(PLANILLA).mtimeMs;
  } catch {
    throw new Error(`No encuentro la planilla de productos. Tiene que estar en ${PLANILLA}.`);
  }
  // La fecha en que se guardó la planilla y la lista de fotos forman parte de la clave del caché:
  // si cambia cualquiera de las dos, la planilla se vuelve a leer. Si no, se usa la lectura anterior.
  const data = await readFilePlanilla(PLANILLA, modified, photos, pointsEnabled());
  // La clave del resumen incluye los datos porque, al cambiar el código, la planilla se vuelve a leer igual.
  logSummary(
    `archivo:${modified}:${fingerprint(data)}`,
    // hourCycle: sin esto, en es-AR las 15:35 salen como "03:35", sin el "p. m.".
    `datos/productos.xlsx, guardada ${new Date(modified).toLocaleString("es-AR", { hourCycle: "h23" })}`,
    data,
  );
  return data;
});

/**
 * Cuánto queda guardada cada página, y con qué marca. Se arma de nuevo cuando cambia la planilla
 * (app/api/planilla/route.ts vence las que tienen la marca de la versión anterior) y, si no, una vez por día.
 */
async function keepPage(version: string) {
  "use cache";
  cacheTag(versionTag(version));
  cacheLife({ stale: 5 * MINUTE, revalidate: DAY, expire: 7 * DAY });
}

/** La marca de todas las páginas armadas con esa versión de la planilla. */
export function versionTag(version: string) {
  return `planilla-${version}`;
}

/**
 * La versión que tiene ahora la planilla de Google (puede tardar uno o dos minutos en notar un cambio).
 * null si los datos salen del archivo del proyecto o si todavía no se pudo leer nunca.
 */
export async function getCurrentVersion() {
  const googleUrl = getGoogleUrl();
  if (!googleUrl) return null;
  try {
    return await readGoogleVersion(googleUrl, listPhotos());
  } catch (error) {
    unstable_rethrow(error);
    return null; // El problema ya quedó en los registros.
  }
}

async function readGoogleVersion(url: string, photoFiles: string[]) {
  // Con "use cache", si pasó el minuto espera la lectura nueva. Sin esto contestaría con la anterior.
  "use cache";
  cacheLife({ stale: 30, revalidate: 30, expire: MINUTE });
  return (await savedGooglePlanilla(url, photoFiles, MINUTE)).version;
}

function getGoogleUrl() {
  const link = process.env.PLANILLA_GOOGLE_URL?.trim();
  return link ? toDownloadUrl(link) : null;
}

/**
 * La última planilla de Google que se leyó bien. Si ya pasaron maxAge segundos la vuelve a leer, pero si Google no
 * responde, o la planilla quedó rota (sin los títulos o sin ningún producto), sigue con la que tenía.
 * Se guarda con unstable_cache y no con "use cache" porque tiene que ser la misma para las páginas y para app/api,
 * que en Vercel corren en servidores distintos, y porque "use cache" no conserva la anterior si la lectura falla.
 */
async function savedGooglePlanilla(url: string, photoFiles: string[], maxAge: number): Promise<GooglePlanilla> {
  // unstable_cache suma a la clave el código de la función, y al compilar no queda igual en las páginas que en app/api.
  // El de una función armada con bind() es siempre el mismo.
  const points = pointsEnabled();
  const read = downloadGooglePlanilla.bind(null, url, photoFiles, points);
  // Con cada publicación del sitio se empieza de cero, porque puede cambiar qué datos se guardan.
  const key = ["planilla-de-google", process.env.VERCEL_DEPLOYMENT_ID ?? "", url, fingerprint([photoFiles, points])];
  const saved = await unstable_cache(read, key, { revalidate: maxAge })();
  return JSON.parse(gunzipSync(Buffer.from(saved, "base64")).toString());
}

/** Lee la planilla de Google y la devuelve lista para guardar. Comprimida ocupa 20 KB en vez de 150. */
async function downloadGooglePlanilla(url: string, photoFiles: string[], points: boolean) {
  try {
    const data = parsePlanilla(await downloadSheets(url), { photoFiles, points });
    if (data.products.length === 0) throw new Error("La planilla de Google no tiene ningún producto para publicar.");
    if (memory.__planillaProblem) {
      memory.__planillaProblem = undefined;
      console.info("Planilla de Google: se volvió a leer bien.");
    }
    const version = fingerprint([data.products, data.store, data.banners]);
    return gzipSync(JSON.stringify({ ...data, version } satisfies GooglePlanilla)).toString("base64");
  } catch (error) {
    unstable_rethrow(error);
    const problem = reason(error);
    if (memory.__planillaProblem !== problem) {
      memory.__planillaProblem = problem;
      console.warn(`${problem} Mientras tanto, la página sigue mostrando la última versión que pudo leer.`);
    }
    throw error;
  }
}

async function downloadSheets(url: string) {
  const program = isSheetProgram(url);
  let response: Response;
  try {
    // Si Google tarda más, se sigue con la última versión: puede haber un cliente esperando la página.
    response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(program ? 20_000 : 10_000) });
  } catch (error) {
    unstable_rethrow(error);
    throw new Error(`No pude conectarme con la planilla de Google: ${reason(error)}`);
  }
  const type = response.headers.get("content-type") ?? "";
  if (type.includes("application/json")) return readProgramAnswer(await response.json());
  if (!response.ok || type.includes("text/html")) {
    throw new Error(
      `La planilla de Google no se pudo leer (${response.status}). ` +
        (program
          ? "En Apps Script, en Implementar → Administrar implementaciones, tiene que ejecutarse como Yo y tener acceso cualquiera."
          : "Revisá que esté publicada: Archivo → Compartir → Publicar en la Web."),
    );
  }
  try {
    return (await readXlsxFile(Buffer.from(await response.arrayBuffer()))) as Sheet[];
  } catch (error) {
    unstable_rethrow(error);
    throw new Error(`No pude leer la planilla de Google: ${reason(error)}`);
  }
}

/** Lo que contesta el programa de la planilla del local (doGet en datos/pet-paradise.gs): las hojas, ya leídas. */
function readProgramAnswer(answer: { hojas?: Sheet[]; error?: string }) {
  if (answer.error) throw new Error(`El programa de la planilla de Google avisa: ${answer.error}`);
  if (!Array.isArray(answer.hojas)) throw new Error("El programa de la planilla de Google no mandó las hojas.");
  return answer.hojas;
}

async function readFilePlanilla(file: string, modified: number, photoFiles: string[], points: boolean) {
  "use cache";
  // Se vuelve a leer cada hora aunque no cambie, para que las promos empiecen y terminen el día que dice la planilla.
  // (La de Google se vuelve a leer cada minuto, así que eso ya pasa solo.)
  cacheLife("hours");
  void modified; // Solo sirve para la clave del caché.

  let sheets: Sheet[];
  try {
    sheets = (await readXlsxFile(file)) as Sheet[];
  } catch (error) {
    throw new Error(`No pude abrir la planilla (¿está guardada como .xlsx?): ${reason(error)}`);
  }
  return parsePlanilla(sheets, { photoFiles, points });
}

function listPhotos() {
  try {
    return readdirSync(PHOTOS_DIR).sort();
  } catch {
    return [];
  }
}

/** Una foto de public/productos ("/productos/GAT-0001.webp"), o null si no está. */
export async function readPhotoFile(src: string) {
  return readFile(path.join(PHOTOS_DIR, path.basename(src))).catch(() => null);
}

function reason(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

/** Resumen corto de los datos, para notar si cambiaron. */
function fingerprint(data: unknown) {
  const json = JSON.stringify(data);
  let hash = 0;
  for (let i = 0; i < json.length; i++) hash = (hash * 31 + json.charCodeAt(i)) | 0;
  return `${json.length}-${hash}`;
}

// El resumen se muestra en la terminal (o en los registros del hosting) una sola vez por cada versión de la planilla.
function logSummary(version: string, label: string, data: PlanillaData) {
  if (memory.__planillaLogged === version) return;
  memory.__planillaLogged = version;
  const { published, hidden, withoutPhoto, missingTabs } = data.summary;
  const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  console.info(
    `Planilla (${label}): ${count(published, "producto publicado", "productos publicados")}, ` +
      `${count(hidden, "oculto", "ocultos")}, ${withoutPhoto} sin foto · ${count(data.banners.length, "banner", "banners")} · ` +
      `${count(data.warnings.length, "aviso", "avisos")}.`,
  );
  if (missingTabs.length > 0) {
    console.info(
      `Planilla: no tiene las pestañas ${missingTabs.join(", ")}, así que para eso se usan los datos de ejemplo.` +
        (version.startsWith("google:") ? " Si ya las agregaste, revisá que esté publicado el documento completo." : ""),
    );
  }
  for (const warning of data.warnings) console.warn(`Planilla: ${warning}`);
}
