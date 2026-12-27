import { formatARS } from "./format";
import type { Product, StoreSettings } from "./types";

/** whatsapp: store.whatsapp (de getStore() en el servidor o de useStore() en el navegador). */
export function whatsappLink(whatsapp: StoreSettings["whatsapp"], message: string = whatsapp.defaultMessage) {
  return `https://wa.me/${whatsapp.number}?text=${encodeURIComponent(message)}`;
}

/** Mensaje de los botones "Consultar por WhatsApp" de un producto. Si está en promo, dice el precio que vio el cliente. */
export function productQuestion(storeName: string, product: Pick<Product, "name" | "sku" | "price" | "promo">) {
  const promo = product.promo ? `, que está en promo a ${formatARS(product.price)}` : "";
  return `¡Hola ${storeName}! Quería consultar por ${product.name} (código ${product.sku})${promo}.`;
}

/** Mensaje de los botones del buscador, cuando lo que busca el cliente no está en la página. */
export function searchQuestion(storeName: string, query: string) {
  return `¡Hola ${storeName}! Estoy buscando “${query}”. ¿Tienen?`;
}
