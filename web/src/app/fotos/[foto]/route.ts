import { getDrivePhotoId } from "@/lib/catalog";
import { downloadDrivePhoto } from "@/lib/google-drive";
import { PLACEHOLDER_PHOTO } from "@/lib/planilla";

const DAY = 24 * 60 * 60;

/**
 * Las fotos de productos que están en Google Drive (columna Foto de la planilla). La página no se las pide a Google en
 * cada visita, porque Google corta cuando son muchas: pasan por acá, y el servidor guarda cada una por 30 días.
 * Solo entrega las que están en la planilla, para que nadie use la página para mostrar otras.
 */
export async function GET(_request: Request, { params }: RouteContext<"/fotos/[foto]">) {
  const { foto } = await params;
  const id = await getDrivePhotoId(`/fotos/${foto}`);
  const photo = id ? await downloadDrivePhoto(id) : null;

  if (!photo) {
    if (id) console.warn(`No pude traer de Google Drive la foto ${foto}. Revisá que esté compartida con "Cualquier persona con el enlace".`);
    // "Foto próximamente". Se guarda solo un minuto: cuando la compartan, aparece sola.
    const headers = { Location: PLACEHOLDER_PHOTO, "Cache-Control": "public, max-age=60, s-maxage=60" };
    return new Response(null, { status: 307, headers });
  }
  return new Response(photo.data, {
    headers: {
      "Content-Type": photo.type,
      "Cache-Control": `public, max-age=${DAY}, s-maxage=${30 * DAY}`,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
