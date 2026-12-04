// De dónde sale la planilla:
// - Si está la variable PLANILLA_GOOGLE_URL (el enlace de "Publicar en la Web" de la planilla de Google),
//   la página lee esa planilla y la vuelve a mirar como mucho una vez por minuto.
// - Si no, lee el archivo datos/productos.xlsx del proyecto (sirve para probar en la compu).
// Leer las pestañas (planilla-workbook.ts) y el resto de la página no cambia según de dónde salga.
import { readdirSync, statSync } from "node:fs";
import path from "node:path";
import { cacheLife } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { cache } from "react";
import readXlsxFile from "read-excel-file/node";
import { toXlsxDownloadUrl } from "./google-sheets";
import { parsePlanilla, type PlanillaData, type Sheet } from "./planilla-workbook";

// Next.js corre desde la carpeta del proyecto (web), así que las rutas se arman desde ahí.
const PLANILLA = path.join(process.cwd(), "datos", "productos.xlsx");
const PHOTOS_DIR = path.join(process.cwd(), "public", "productos");

type GoogleRead = { ok: true; data: PlanillaData } | { ok: false; problem: string };

// Se guarda en globalThis porque en desarrollo cada página tiene su propia copia de este archivo.
const memory = globalThis as typeof globalThis & {
  /** Versión de la planilla cuyo resumen ya se mostró en la terminal. */
  __planillaLogged?: string;
  /** Último problema que se mostró en la terminal, para no repetirlo en cada visita. */
  __planillaProblem?: string;
  /** La última planilla de Google que se pudo leer bien. */
  __ultimaPlanillaGoogle?: { url: string; data: PlanillaData };
};

/** La planilla entera. Se lee una sola vez por visita, aunque la pidan varias partes de la página. */
export const loadPlanilla = cache(async (): Promise<PlanillaData> => {
  const photos = listPhotos();
  const googleLink = process.env.PLANILLA_GOOGLE_URL?.trim();
  if (googleLink) return loadGooglePlanilla(toXlsxDownloadUrl(googleLink), photos);

  let modified: number;
  try {
    modified = statSync(PLANILLA).mtimeMs;
  } catch {
    throw new Error(`No encuentro la planilla de productos. Tiene que estar en ${PLANILLA}.`);
  }
  // La fecha en que se guardó la planilla y la lista de fotos forman parte de la clave del caché:
  // si cambia cualquiera de las dos, la planilla se vuelve a leer. Si no, se usa la lectura anterior.
  const data = await readFilePlanilla(PLANILLA, modified, photos);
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
 * Si Google no responde, o la planilla quedó rota (sin los títulos o sin ningún producto),
 * la página sigue mostrando la última versión que pudo leer en vez de mostrar un error.
 */
async function loadGooglePlanilla(url: string, photos: string[]) {
  const result = await readGooglePlanilla(url, photos);
  const last = memory.__ultimaPlanillaGoogle;
  const previous = last?.url === url ? last.data : undefined;

  let problem: string;
  if (!result.ok) {
    problem = result.problem;
  } else if (result.data.products.length === 0 && previous) {
    problem = "La planilla de Google no tiene ningún producto para publicar.";
  } else {
    memory.__ultimaPlanillaGoogle = { url, data: result.data };
    if (memory.__planillaProblem) {
      memory.__planillaProblem = undefined;
      console.info("Planilla de Google: se volvió a leer bien.");
    }
    logSummary(`google:${fingerprint(result.data)}`, "planilla de Google", result.data);
    return result.data;
  }

  // Recién arrancado el servidor no hay ninguna versión anterior para mostrar.
  if (!previous) throw new Error(problem);
  if (memory.__planillaProblem !== problem) {
    memory.__planillaProblem = problem;
    console.warn(`${problem} Mientras tanto, la página sigue mostrando la última versión que pudo leer.`);
  }
  return previous;
}

async function readGooglePlanilla(url: string, photoFiles: string[]): Promise<GoogleRead> {
  "use cache";
  // Como mucho una vez por minuto se vuelve a pedir la planilla.
  cacheLife({ stale: 300, revalidate: 60, expire: 60 * 60 * 24 * 7 });

  // Los problemas se devuelven en vez de lanzarse, para que loadGooglePlanilla pueda seguir
  // mostrando la última versión buena.
  let response: Response;
  try {
    response = await fetch(url);
  } catch (error) {
    unstable_rethrow(error);
    return { ok: false, problem: `No pude conectarme con la planilla de Google: ${reason(error)}` };
  }
  if (!response.ok) {
    return {
      ok: false,
      problem: `La planilla de Google respondió con un error (${response.status}). Revisá que siga publicada en la Web.`,
    };
  }
  if ((response.headers.get("content-type") ?? "").includes("text/html")) {
    return {
      ok: false,
      problem:
        "La planilla de Google no se pudo descargar como Excel. Revisá que esté publicada: Archivo → Compartir → Publicar en la Web.",
    };
  }
  try {
    const workbook = Buffer.from(await response.arrayBuffer());
    const sheets = (await readXlsxFile(workbook)) as Sheet[];
    return { ok: true, data: parsePlanilla(sheets, { photoFiles }) };
  } catch (error) {
    unstable_rethrow(error);
    return { ok: false, problem: `No pude leer la planilla de Google: ${reason(error)}` };
  }
}

async function readFilePlanilla(file: string, modified: number, photoFiles: string[]) {
  "use cache";
  cacheLife("max");
  void modified; // Solo sirve para la clave del caché.

  let sheets: Sheet[];
  try {
    sheets = (await readXlsxFile(file)) as Sheet[];
  } catch (error) {
    throw new Error(`No pude abrir la planilla (¿está guardada como .xlsx?): ${reason(error)}`);
  }
  return parsePlanilla(sheets, { photoFiles });
}

function listPhotos() {
  try {
    return readdirSync(PHOTOS_DIR).sort();
  } catch {
    return [];
  }
}

function reason(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

/** Resumen corto de los datos, para notar si la planilla cambió. */
function fingerprint(data: PlanillaData) {
  const json = JSON.stringify([data.products, data.store, data.banners, data.rewards, data.warnings]);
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
      `${count(data.rewards.length, "premio", "premios")} · ${count(data.warnings.length, "aviso", "avisos")}.`,
  );
  if (missingTabs.length > 0) {
    console.info(
      `Planilla: no tiene las pestañas ${missingTabs.join(", ")}, así que para eso se usan los datos de ejemplo.` +
        (version.startsWith("google:") ? " Si ya las agregaste, revisá que esté publicado el documento completo." : ""),
    );
  }
  for (const warning of data.warnings) console.warn(`Planilla: ${warning}`);
}
