"use client";

import { ErrorMessage } from "@/components/layout/ErrorMessage";
import "./globals.css";

/** Lo que se ve si falla hasta el encabezado (por ejemplo, si nunca se pudo leer la planilla). Reemplaza a layout.tsx. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="es-AR">
      <title>Algo no anduvo</title>
      <body>
        <ErrorMessage retry={retry} />
      </body>
    </html>
  );
}
