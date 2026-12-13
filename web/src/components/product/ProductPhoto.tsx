import Image, { type ImageProps } from "next/image";
import { isReadyPhoto } from "@/lib/product";

/**
 * Foto de un producto, del tamaño del cuadro que la contiene.
 * Las fotos ya preparadas se muestran como están, sin pasar por el optimizador de imágenes del hosting:
 * son cientos, y el plan gratis de Vercel tiene un cupo por mes (al pasarse, las fotos nuevas no se ven).
 */
export function ProductPhoto({ src, alt, ...props }: Omit<ImageProps, "src" | "fill" | "unoptimized"> & { src: string }) {
  return <Image {...props} src={src} alt={alt} fill unoptimized={isReadyPhoto(src)} />;
}
