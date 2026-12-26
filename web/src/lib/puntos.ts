// Los puntos por DNI: lo que usan el servidor y el navegador. De dónde salen los datos está en puntos-source.ts.
import type { Reward } from "./types";

/** Lo que es igual para todos: cada cuántos pesos de compra se suma 1 punto, y los premios. */
export type PointsProgram = { pesosPerPoint: number; rewards: Reward[] };

/** Lo que contesta la consulta de un DNI (app/api/puntos/route.ts). */
export type PointsAnswer = PointsProgram & { points: number };

/** Los números de un DNI, escrito con puntos o sin ellos. null si no son 7 u 8. */
export function parseDni(value: unknown) {
  const digits = String(value ?? "").replace(/[\s.-]/g, "");
  return /^[1-9]\d{6,7}$/.test(digits) ? digits : null;
}

export function pointsFor(amount: number, pesosPerPoint: number) {
  return Math.floor(amount / pesosPerPoint);
}
