import Image from "next/image";
import logo from "@/assets/logo.png";
import { cn } from "@/lib/format";

/**
 * El logo del local, sin fondo (src/assets/logo.png). Para cambiarlo, se reemplaza ese archivo por otro
 * con el mismo nombre: el ancho se calcula solo.
 * className: el alto en cada pantalla, por ejemplo "h-12 md:h-16".
 * loading="eager" solo donde se ve apenas abre la página (el encabezado).
 */
export function Logo({
  name,
  className,
  loading,
}: {
  name: string;
  className?: string;
  loading?: "eager" | "lazy";
}) {
  // Se pide al tamaño más grande al que se muestra (64 px de alto); en pantallas nítidas, al doble.
  // max-w-none: Tailwind les pone max-width: 100% a las imágenes, y con eso el navegador puede dejarle
  // al logo un lugar de 0 px (en tablet, el buscador le pasaba por encima).
  return (
    <Image src={logo} alt={name} height={64} loading={loading} className={cn("h-12 w-auto max-w-none", className)} />
  );
}
