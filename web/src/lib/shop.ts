// Las partes de la página que se prenden y se apagan: el carrito, si se puede comprar en la página (store.onlineShop),
// y los puntos, si está conectada su planilla (pointsEnabled, en puntos-source.ts).

/** Si un enlace de la página lleva a una parte que está apagada. */
export function isOffLink(href: string, { onlineShop, points }: { onlineShop: boolean; points: boolean }) {
  const path = href.split(/[?#]/)[0];
  const leadsTo = (page: string) => path === page || path.startsWith(`${page}/`);
  return (!onlineShop && leadsTo("/carrito")) || (!points && leadsTo("/puntos"));
}
