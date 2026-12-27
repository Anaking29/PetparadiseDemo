import { getProductBySlug, readProductPhoto } from "@/lib/catalog";
import { GENERAL_SHARE_IMAGE } from "@/lib/seo";
import { generalShareImage, productShareImage } from "@/lib/share-image";

const DAY = 24 * 60 * 60;

/** La imagen que se ve al compartir un enlace de la página: /fotos/compartir/<dirección del producto>.jpg. */
export async function GET(_request: Request, { params }: RouteContext<"/fotos/compartir/[imagen]">) {
  const { imagen } = await params;
  const name = imagen.replace(/\.jpg$/, "");
  const product = name === GENERAL_SHARE_IMAGE ? null : await getProductBySlug(name);
  if (!product && name !== GENERAL_SHARE_IMAGE) return new Response(null, { status: 404 });

  // Si la foto no está o no se puede leer (en Google Drive puede haber cualquier cosa), va la imagen general.
  const photo = product && (await readProductPhoto(product));
  const image = (photo && (await productShareImage(photo).catch(() => null))) ?? (await generalShareImage());
  return new Response(new Uint8Array(image), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": `public, max-age=${DAY}, s-maxage=${DAY}`,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
