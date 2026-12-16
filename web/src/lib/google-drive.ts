// Las fotos de productos que el local guarda en Google Drive y pega como enlace en la columna Foto de la planilla.
// No importa nada, así se puede probar suelto.

/** El lado más largo de la foto, en píxeles: alcanza para la ficha del producto y pesa poco. */
const SIZE = 900;

/**
 * El código de un archivo de Google Drive, sacado del enlace para compartirlo (.../file/d/<código>/view o
 * .../open?id=<código>). null si el enlace es de otra cosa, por ejemplo de una carpeta.
 */
export function driveFileId(link: string): string | null {
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return null;
  }
  if (url.hostname !== "drive.google.com") return null;
  const id = url.pathname.match(/\/d\/([^/]+)/)?.[1] ?? url.searchParams.get("id");
  return id && /^[\w-]{20,}$/.test(id) ? id : null;
}

/**
 * Baja la foto de Google Drive, o null si no se puede (por ejemplo, si no está compartida con "Cualquier persona con
 * el enlace"). Google la entrega achicada, derecha y sin los datos que guarda el celular, como el lugar donde se sacó.
 */
export async function downloadDrivePhoto(id: string) {
  const addresses = [
    `https://lh3.googleusercontent.com/d/${id}=s${SIZE}-rw`,
    // La miniatura de Drive, por si la primera (que no está documentada) algún día deja de andar.
    `https://drive.google.com/thumbnail?id=${id}&sz=w${SIZE}`,
  ];
  for (const address of addresses) {
    try {
      const response = await fetch(address, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
      const type = response.headers.get("content-type") ?? "";
      // Si no está compartida, en vez de la foto llega la página para iniciar sesión en Google.
      if (response.ok && /^image\/(webp|jpeg|png|gif)\b/.test(type)) return { type, data: await response.arrayBuffer() };
      await response.body?.cancel();
    } catch {
      // Google no contestó: se prueba con la otra dirección.
    }
  }
  return null;
}
