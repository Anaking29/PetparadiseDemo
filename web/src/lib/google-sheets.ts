// Enlaces de planillas de Google. No importa nada, así se puede probar suelto.

/**
 * Convierte el enlace que copia el local en el que descarga los datos. Acepta tres:
 * - El del programa del Google Sheets del local (datos/pet-paradise.gs), que es privado y contesta solo lo de la página.
 * - El de "Publicar en la Web" (en cualquier formato) y el de compartir o editar: se baja la planilla como Excel (.xlsx).
 * Un enlace que no es de Google se usa tal cual.
 */
export function toDownloadUrl(link: string): string {
  let url: URL;
  try {
    url = new URL(link.trim());
  } catch {
    throw new Error(`El enlace de la planilla de Google no es válido: "${link}".`);
  }
  if (isSheetProgram(url)) url.searchParams.set("datos", "pagina");
  if (url.hostname !== "docs.google.com") return url.toString();

  // Publicada en la Web: .../d/e/2PACX-.../pubhtml o .../pub?output=csv → .../pub?output=xlsx
  if (/\/pub(html)?$/.test(url.pathname)) {
    url.pathname = url.pathname.replace(/\/pubhtml$/, "/pub");
    url.searchParams.set("output", "xlsx");
    url.hash = "";
    return url.toString();
  }

  // Enlace para compartir o editar: .../d/<id>/edit → .../d/<id>/export?format=xlsx
  // (solo funciona si la planilla está compartida con "cualquier persona con el enlace").
  const id = url.pathname.match(/\/spreadsheets\/d\/([^/]+)/)?.[1];
  if (id && id !== "e") return `https://docs.google.com/spreadsheets/d/${id}/export?format=xlsx`;
  return url.toString();
}

/** Si es la dirección de un programa de Apps Script: https://script.google.com/macros/s/.../exec */
export function isSheetProgram(url: string | URL) {
  return new URL(url).hostname === "script.google.com";
}
