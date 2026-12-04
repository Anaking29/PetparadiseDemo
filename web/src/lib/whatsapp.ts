import type { StoreSettings } from "./types";

/** whatsapp: store.whatsapp (de getStore() en el servidor o de useStore() en el navegador). */
export function whatsappLink(whatsapp: StoreSettings["whatsapp"], message: string = whatsapp.defaultMessage) {
  return `https://wa.me/${whatsapp.number}?text=${encodeURIComponent(message)}`;
}
