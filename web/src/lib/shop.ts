// Las partes de la página que existen solo si se puede comprar en ella (store.onlineShop):
// el carrito, las cuentas y la tienda de puntos. Con las compras apagadas, la página es un catálogo.

const SHOP_PAGES = ["/carrito", "/cuenta", "/puntos"];

/** Si un enlace de la página lleva al carrito, a la cuenta o a la tienda de puntos. */
export function isShopLink(href: string) {
  const path = href.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  return SHOP_PAGES.some((page) => path === page || path.startsWith(`${page}/`));
}
