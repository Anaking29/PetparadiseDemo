/** Datos para Google, que no se ven en la página (ver lib/seo.ts). */
export function JsonLd({ data }: { data: object }) {
  // Sin "<": así un texto de la planilla no puede cerrar la etiqueta y meter otra cosa en la página.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
