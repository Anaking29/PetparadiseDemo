// Arma la imagen que se ve al compartir un enlace de la página: el logo del local (src/assets/logo.png) sobre el verde
// de la página y, al lado, la foto del producto o la de src/assets/compartir.jpg.
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { OverlayOptions } from "sharp";
import { SHARE_IMAGE_SIZE } from "./seo";

const { width, height } = SHARE_IMAGE_SIZE;
const ASSETS = path.join(process.cwd(), "src", "assets");

// Los colores de globals.css: brand-600, brand-700 y mango-400.
const GREEN = "#12837a";
const DARK_GREEN = "#116962";
const YELLOW = "#ffbb33";

/** El recuadro de la foto. Está cerca del medio porque a veces WhatsApp muestra solo el centro de la imagen. */
const CARD = { size: 570, left: 500, top: 30, radius: 44 };
const LOGO = { left: 60, width: 380, height: 500 };

/**
 * sharp se carga recién al pedir una imagen, no al compilar: Hostinger compila en un Linux más viejo, y si ahí no
 * anduviera, no se podría publicar la página.
 */
const loadSharp = async () => (await import("sharp")).default;

/** photo: la foto del producto, como sale de public/productos o de Google Drive. */
export async function productShareImage(photo: ArrayBuffer | Buffer) {
  const sharp = await loadSharp();
  const { size, left, top, radius } = CARD;
  const fitted = await sharp(photo).resize(size, size, { fit: "inside", withoutEnlargement: true }).toBuffer();
  const card = await sharp({ create: { width: size, height: size, channels: 4, background: "#fff" } })
    .composite([
      { input: fitted },
      { input: svg(size, size, `<rect width="${size}" height="${size}" rx="${radius}"/>`), blend: "dest-in" },
    ])
    .png()
    .toBuffer();
  return compose([{ input: paws([[110, 90, 2.2, -18], [350, 560, 2.6, 14], [1138, 110, 2, 16], [1138, 545, 1.6, -12]]) }, { input: card, left, top }]);
}

export async function generalShareImage() {
  const sharp = await loadSharp();
  const photo = await sharp(await readFile(path.join(ASSETS, "compartir.jpg"))).resize(740, height).toBuffer();
  const edge = (x: number) => `M0 0H${x}C${x - 60} 160 ${x - 60} 460 ${x + 20} ${height}H0Z`;
  return compose([
    { input: photo, left: width - 740, top: 0 },
    { input: svg(width, height, `<path d="${edge(560)}" fill="${YELLOW}"/><path d="${edge(540)}" fill="${GREEN}"/>`) },
    { input: paws([[110, 90, 2.2, -18], [330, 560, 2.6, 14], [420, 70, 1.5, 12]]) },
  ]);
}

async function compose(layers: OverlayOptions[]) {
  const sharp = await loadSharp();
  const logo = await sharp(await readFile(path.join(ASSETS, "logo.png")))
    .resize(LOGO.width, LOGO.height, { fit: "inside" })
    .toBuffer({ resolveWithObject: true });
  const left = LOGO.left + Math.round((LOGO.width - logo.info.width) / 2);
  const top = Math.round((height - logo.info.height) / 2);
  return sharp({ create: { width, height, channels: 3, background: GREEN } })
    .composite([...layers, { input: logo.data, left, top }])
    .jpeg({ quality: 82 })
    .toBuffer();
}

/** Las huellas del fondo: dónde va cada una, de qué tamaño y cuántos grados está girada. */
function paws(positions: [x: number, y: number, scale: number, degrees: number][]) {
  // El mismo dibujo que src/app/icon.svg.
  const paw =
    '<ellipse cx="32" cy="40" rx="11" ry="9.5"/>' +
    '<ellipse cx="18.5" cy="28" rx="5" ry="6.5" transform="rotate(-20 18.5 28)"/>' +
    '<ellipse cx="27" cy="19.5" rx="5" ry="6.5" transform="rotate(-6 27 19.5)"/>' +
    '<ellipse cx="37" cy="19.5" rx="5" ry="6.5" transform="rotate(6 37 19.5)"/>' +
    '<ellipse cx="45.5" cy="28" rx="5" ry="6.5" transform="rotate(20 45.5 28)"/>';
  const drawings = positions.map(
    ([x, y, scale, degrees]) => `<g transform="translate(${x} ${y}) rotate(${degrees}) scale(${scale}) translate(-32 -32)">${paw}</g>`,
  );
  return svg(width, height, `<g fill="${DARK_GREEN}" opacity="0.75">${drawings.join("")}</g>`);
}

function svg(w: number, h: number, content: string) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${content}</svg>`);
}
