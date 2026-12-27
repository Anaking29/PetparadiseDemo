import type { StoreSettings } from "@/lib/types";

// Datos del local de respaldo. Los que valen son los de la pestaña "Datos del local" de la planilla:
// estos solo se usan para lo que la planilla no tenga (o tenga mal escrito). Los de contacto ya son los
// del local (de su Instagram).
export const storeDefaults: StoreSettings = {
  name: "Pet Paradise",
  /**
   * La dirección temporal que dio Hostinger. Cuando el local tenga su dominio, se pone en la planilla ("Página web" en
   * la pestaña "Datos del local"): si no, los enlaces que se comparten siguen buscando la foto en esta.
   */
  website: "https://teeming-lightpink-anteater-94.hostingersite.com",
  /** Con true, muestra arriba de todo la franja "Versión de prueba · Los precios todavía no están confirmados". */
  demoMode: false,
  /**
   * Por ahora la página es un catálogo, sin carrito. Para vender por la página se prende
   * desde la planilla: "Compras en la página: Sí" en la pestaña "Datos del local".
   */
  onlineShop: false,
  copyrightYear: 2026,

  whatsapp: {
    number: "5491123993383",
    defaultMessage: "¡Hola Pet Paradise! Quería hacer una consulta.",
  },

  // Faltan el email y el Facebook del local: con null no se muestran. Al completarlos en la planilla, aparecen.
  contact: {
    email: null,
    phone: "11 2399-3383",
    address: "Av. Mitre 1682, Avellaneda",
    mapsQuery: "Av. Mitre 1682, Avellaneda",
    hours: ["Lunes a sábados: 9 a 13 h y 17 a 20 h"],
    instagram: "https://instagram.com/petshop.paradise_",
    facebook: null,
  },

  // El envío gratis y las cuotas son promesas a los clientes: valen solo si están en la planilla.
  shipping: {
    freeFrom: null,
    zone: "hasta unas 10 cuadras del local",
    minimum: true,
  },

  installments: null,

  dataFiscal: null,
};

/** Los medios de pago que acepta el local: la lista va en el pie de página, y el resumen, en el inicio y en las fichas. */
export const payments = {
  list: ["Mercado Pago", "Tarjetas de crédito y débito", "Transferencia", "Efectivo en el local"],
  summary: "Mercado Pago, tarjetas, transferencia o efectivo",
};
