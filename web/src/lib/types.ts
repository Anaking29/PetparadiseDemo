/** Las secciones por mascota. Cada una es también la dirección de su página (/perros, /otras-mascotas). */
export type Species = "perros" | "gatos" | "otras-mascotas";

export type Category = {
  slug: string;
  name: string;
  /** El texto del encabezado de su página. Uno por sección cuando no tienen los mismos productos. */
  description: string | Partial<Record<Species, string>>;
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

/** La marca como va en un producto. Una nueva sale de la planilla, y su color, de brandColor() (data/brands.ts). */
export type ProductBrand = Pick<Brand, "slug" | "name">;

export type Product = {
  /** Código del producto: es lo que se usa para emparejar con el sistema de stock del local. */
  sku: string;
  slug: string;
  name: string;
  /** Vacía para productos sin marca. */
  brand?: ProductBrand;
  /** Para qué mascotas es. Casi siempre una; las camas y colchonetas, por ejemplo, son para perros y gatos. */
  species: Species[];
  category: string;
  /** Peso en kg, para mostrar el precio por kilo. */
  weightKg?: number;
  /** El precio que se cobra hoy: durante una promo, el precio promo. */
  price: number;
  /** Durante una promo, el precio de siempre (se muestra tachado). */
  listPrice?: number;
  /** Durante una promo, sus fechas como "2026-12-31" (from puede faltar). Fuera de esas fechas no está. */
  promo?: { from?: string; until: string };
  /** Unidades disponibles. Sin dato (vacío en la planilla), el producto está disponible y no se dice cuántas quedan. */
  stock?: number;
  image: string;
  /** Quién sacó la foto, cuando hay que darle crédito (fotos provisorias). */
  imageCredit?: string;
  /** La foto muestra algo parecido, no este producto: la página lo aclara con "Foto ilustrativa". */
  illustrativePhoto?: boolean;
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
  /** La dirección de la página, sin la barra del final ("https://www.local.com.ar"). La usan lib/seo.ts y el sitemap. */
  website: string;
  /** Muestra la franja "Versión de prueba" arriba de todo. */
  demoMode: boolean;
  /**
   * Si se puede comprar en la página, con el carrito.
   * Con false la página es un catálogo: muestra productos y precios, y las consultas van por WhatsApp.
   */
  onlineShop: boolean;
  copyrightYear: number;
  /** number: formato internacional sin "+" ni espacios (ej: 5491123456789). */
  whatsapp: { number: string; defaultMessage: string };
  contact: {
    /** null mientras falte el del local: no se muestra, y los formularios van solo por WhatsApp. */
    email: string | null;
    phone: string;
    address: string;
    /** Lo que se busca en Google Maps con el botón "Cómo llegar". */
    mapsQuery: string;
    hours: string[];
    instagram: string;
    /** null mientras falte el del local: no se muestra el ícono. */
    facebook: string | null;
  };
  /**
   * freeFrom: monto desde el que el envío es gratis. Con 0 es gratis siempre, dentro de la zona; con null, nunca.
   * minimum: la compra mínima para hacer un envío. Con true hay, pero no se dice cuánto; con false, no hay.
   */
  shipping: { freeFrom: number | null; zone: string; minimum: number | boolean };
  /** Cuotas sin interés que se muestran en los precios, o null para no mostrarlas. */
  installments: { count: number } | null;
  /** A dónde lleva el logo Data Fiscal de ARCA (Formulario 960 D), que va en el pie. null mientras falte. */
  dataFiscal: string | null;
};
