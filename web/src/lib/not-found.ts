import { cacheLife } from "next/cache";

/**
 * Va antes de notFound() en las páginas que salen de la planilla (productos y marcas): así el aviso de que no existe
 * se guarda como mucho 5 minutos (las demás páginas, hasta una semana). Si no, al volver a publicar un producto que
 * estaba oculto, el primer cliente que entra lo seguiría viendo como no encontrado.
 */
export async function keepNotFoundBriefly() {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });
}
