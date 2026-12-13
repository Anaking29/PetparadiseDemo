import { revalidateTag } from "next/cache";
import { getCurrentVersion, versionTag } from "@/lib/planilla-source";

/**
 * La llama KeepUpToDate.tsx en cada visita, con la versión de la planilla con la que se armó la página que se está
 * viendo. Contesta con la versión de ahora y, si es otra, vence todas las páginas armadas con aquella: la próxima
 * visita a cada una espera a que se arme con los datos nuevos, en vez de recibir los anteriores.
 * Las que ya se armaron con los datos nuevos tienen otra marca, así que quedan como están.
 */
export async function POST(request: Request) {
  const shown = await request.text();
  const version = await getCurrentVersion();
  if (version && version !== shown && /^[\d-]{3,40}$/.test(shown)) revalidateTag(versionTag(shown), { expire: 0 });
  return Response.json({ version });
}
