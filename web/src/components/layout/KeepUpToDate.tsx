"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";

/** Mientras se recorre el sitio, cada cuánto se vuelve a preguntar si cambió la planilla. */
const ASK_EVERY_MS = 60_000;
/**
 * Cuántas veces se puede traer de nuevo una página para llegar a la misma versión. Alcanza con una o dos:
 * la primera puede llegar un instante antes de que el servidor termine de descartar la página vieja.
 */
const MAX_REFRESHES = 4;

/** La última respuesta del servidor. Sirve para todas las páginas de la visita. */
let latest = { version: "", askedAt: 0 };

/**
 * Las páginas se guardan armadas para que abran al instante, así que pueden haber quedado con datos anteriores
 * (por ejemplo, un precio viejo). Esto pregunta en segundo plano si la planilla cambió y, si cambió, corrige
 * la página que se está viendo sin recargarla. Ver app/api/planilla/route.ts.
 */
export function KeepUpToDate({ layoutVersion }: { layoutVersion: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [refreshing, startRefresh] = useTransition();
  const refreshes = useRef({ target: "", count: 0 });

  // Corre al entrar a cada página y después de traerla de nuevo, para comprobar que haya quedado al día.
  useEffect(() => {
    if (refreshing) return;
    let left = false;

    async function check() {
      const shown = pageVersion();
      if (!shown || document.hidden) return;
      const version = await askVersion(shown);
      // El encabezado y el pie no cambian al pasar de una página a otra, así que pueden ser de otra versión.
      if (left || !version || (version === pageVersion() && version === layoutVersion)) return;
      const target = `${pathname} ${version}`;
      if (refreshes.current.target !== target) refreshes.current = { target, count: 0 };
      if (refreshes.current.count >= MAX_REFRESHES) return;
      refreshes.current.count++;
      startRefresh(() => router.refresh());
    }

    // Un momento después, para no competir con la carga de la página.
    const timer = setTimeout(check, 300);
    // Y al volver a una pestaña que quedó abierta.
    document.addEventListener("visibilitychange", check);
    return () => {
      left = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [layoutVersion, pathname, refreshing, router]);

  return null;
}

/** La versión de la planilla con la que se armó la página que se está viendo (la pone layout.tsx). */
function pageVersion() {
  return document.querySelector<HTMLMetaElement>('meta[name="planilla"]')?.content;
}

async function askVersion(shown: string): Promise<string | null> {
  if (latest.version === shown && Date.now() - latest.askedAt < ASK_EVERY_MS) return shown;
  try {
    const response = await fetch("/api/planilla", { method: "POST", body: shown });
    const { version } = (await response.json()) as { version: string | null };
    if (version) latest = { version, askedAt: Date.now() };
    return version;
  } catch {
    return null; // Sin conexión, la página queda como está.
  }
}
