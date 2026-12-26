import { unstable_rethrow } from "next/navigation";
import { parseDni } from "@/lib/puntos";
import { lookUpPoints, pointsEnabled } from "@/lib/puntos-source";

// Cuántas consultas puede hacer una misma conexión cada 10 minutos. Alcanza de sobra para un cliente (o para el local,
// que atiende a varios), y complica a quien quiera probar DNI de a miles.
const MAX_QUESTIONS = 30;
const PERIOD_MS = 10 * 60_000;

const asked = new Map<string, { count: number; until: number }>();

/**
 * Los puntos de un DNI, para la página de Puntos. No pide contraseña: contesta solo cuántos tiene, y para canjearlos
 * hay que ir al local con el documento. El DNI llega en el cuerpo del pedido, no en la dirección, para que no quede
 * en los registros ni en el historial.
 */
export async function POST(request: Request) {
  if (!pointsEnabled()) return Response.json(null, { status: 404 });
  const body = (await request.json().catch(() => null)) as { dni?: unknown } | null;
  const dni = parseDni(body?.dni);
  if (!dni) return Response.json(null, { status: 400 });
  if (tooMany(request)) return Response.json(null, { status: 429 });
  try {
    return Response.json(await lookUpPoints(dni), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    unstable_rethrow(error);
    console.warn(error instanceof Error ? error.message : String(error));
    return Response.json(null, { status: 502 });
  }
}

function tooMany(request: Request) {
  const connection =
    request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "";
  const now = Date.now();
  const entry = asked.get(connection);
  if (entry && entry.until > now) return ++entry.count > MAX_QUESTIONS;
  for (const [key, { until }] of asked) if (until <= now) asked.delete(key);
  asked.set(connection, { count: 1, until: now + PERIOD_MS });
  return false;
}
