import type { Product, StoreSettings } from "./types";

/** whatsapp: store.whatsapp (de getStore() en el servidor o de useStore() en el navegador). */
export function whatsappLink(whatsapp: StoreSettings["whatsapp"], message: string = whatsapp.defaultMessage) {
  return `https://wa.me/${whatsapp.number}?text=${encodeURIComponent(message)}`;
}

/** Mensaje de los botones "Consultar por WhatsApp" de un producto. */
export function productQuestion(storeName: string, product: Pick<Product, "name" | "sku">) {
  return `¡Hola ${storeName}! Quería consultar por ${product.name} (código ${product.sku}).`;
}
