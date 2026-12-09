import type { StoreSettings } from "@/lib/types";

// Datos del local de ejemplo. Los reales se cargan en la pestaña "Datos del local" de la planilla:
// estos valores solo se usan para lo que la planilla no tenga (o tenga mal escrito).
export const storeDefaults: StoreSettings = {
  name: "Pet Paradise",
  /** Muestra la franja "Versión de prueba" arriba de todo. Apagar al publicar. */
  demoMode: true,
  /**
   * Por ahora la página es un catálogo, sin carrito ni cuentas. Para vender por la página se prende
   * desde la planilla: "Compras en la página: Sí" en la pestaña "Datos del local".
   */
  onlineShop: false,
  copyrightYear: 2026,

  whatsapp: {
    number: "5491100000000",
    defaultMessage: "¡Hola Pet Paradise! Quería hacer una consulta.",
  },

  contact: {
    email: "hola@petparadise.com.ar",
    phone: "11 0000-0000",
    address: "Dirección del local (a confirmar)",
    mapsQuery: "pet shop",
    hours: ["Lunes a viernes: 9 a 20 h", "Sábados: 9 a 14 h"],
    instagram: "https://instagram.com/",
    facebook: "https://facebook.com/",
  },

  shipping: {
    freeFrom: 35000,
    zone: "en zona de cobertura",
  },

  installments: { count: 3 },

  points: {
    /** Cada cuántos pesos de compra se suma 1 punto. */
    pesosPerPoint: 100,
    /** Puntos de regalo al crear la cuenta. */
    welcomeBonus: 500,
  },
};
