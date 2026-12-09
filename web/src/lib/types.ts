export type Species = "perros" | "gatos";

export type Category = {
  slug: string;
  name: string;
  description: string;
  species: Species[];
  image: Partial<Record<Species, string>>;
  /** Qué parte de la foto se ve en el encabezado ancho (CSS object-position). Por defecto, el centro. */
  imagePosition?: Partial<Record<Species, string>>;
};

export type Brand = {
  slug: string;
  name: string;
  /** Color del nombre en las tarjetas de marca (hasta tener los logos oficiales). */
  color: string;
};

export type Product = {
  /** Código del producto: es lo que se usa para emparejar con el sistema de stock del local. */
  sku: string;
  slug: string;
  name: string;
  /** Slug de la marca. Vacío para productos sin marca. */
  brand?: string;
  species: Species;
  category: string;
  /** Peso en kg, para mostrar el precio por kilo. */
  weightKg?: number;
  price: number;
  /** Precio anterior (si está en promoción). */
  listPrice?: number;
  stock: number;
  image: string;
  /** Quién sacó la foto, cuando hay que darle crédito (fotos provisorias). */
  imageCredit?: string;
  /** Texto de la ficha. Puede estar vacío. */
  description: string;
  bestSeller?: boolean;
};

export type RewardIcon = "bone" | "truck" | "ticket" | "gift" | "percent" | "package";

export type Reward = {
  id: string;
  name: string;
  description: string;
  points: number;
  icon: RewardIcon;
};

/** Una diapositiva del carrusel del inicio. */
export type Banner = {
  image: string;
  /** Qué parte de la foto queda a la vista (CSS object-position). Por defecto, el centro. */
  imagePosition?: string;
  /** Título chico (la etiqueta amarilla). Vacío para no mostrarlo. */
  eyebrow: string;
  title: string;
  text: string;
  /** Sin botón, la diapositiva se muestra igual pero no lleva a ningún lado. */
  cta?: { label: string; href: string };
};

/** Datos del local. Salen de la pestaña "Datos del local" de la planilla; lo que falte, de config/store.ts. */
export type StoreSettings = {
  name: string;
  /** Muestra la franja "Versión de prueba" arriba de todo. */
  demoMode: boolean;
  /**
   * Si se puede comprar en la página: carrito, cuentas y tienda de puntos.
   * Con false la página es un catálogo: muestra productos y precios, y las consultas van por WhatsApp.
   */
  onlineShop: boolean;
  copyrightYear: number;
  /** number: formato internacional sin "+" ni espacios (ej: 5491123456789). */
  whatsapp: { number: string; defaultMessage: string };
  contact: {
    email: string;
    phone: string;
    address: string;
    /** Lo que se busca en Google Maps con el botón "Cómo llegar". */
    mapsQuery: string;
    hours: string[];
    instagram: string;
    facebook: string;
  };
  /** freeFrom: monto desde el que el envío es gratis, o null si no hay envío gratis. */
  shipping: { freeFrom: number | null; zone: string };
  /** Cuotas sin interés que se muestran en los precios, o null para no mostrarlas. */
  installments: { count: number } | null;
  points: { pesosPerPoint: number; welcomeBonus: number };
};
