import type { StoreSettings } from "@/lib/types";

// Datos del local de respaldo. Los que valen son los de la pestaña "Datos del local" de la planilla:
// estos solo se usan para lo que la planilla no tenga (o tenga mal escrito). Los de contacto ya son los
// del local (de su Instagram), salvo el email y el Facebook, que siguen siendo de ejemplo.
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
    number: "5491123993383",
    defaultMessage: "¡Hola Pet Paradise! Quería hacer una consulta.",
  },

  contact: {
    email: "hola@petparadise.com.ar", // de ejemplo
    phone: "11 2399-3383",
    address: "Av. Mitre 1682, Avellaneda",
    mapsQuery: "Av. Mitre 1682, Avellaneda",
    hours: ["Lunes a sábados: 9 a 13 h y 17 a 20 h"],
    instagram: "https://instagram.com/petshop.paradise_",
    facebook: "https://facebook.com/", // de ejemplo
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
