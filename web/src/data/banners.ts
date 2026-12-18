// Banners del carrusel del inicio. Los reales se cargan en la pestaña "Banners" de la planilla;
// los de acá se muestran si la planilla no tiene esa pestaña o no tiene ningún banner para publicar.
import type { Banner } from "@/lib/types";
import { photos, unsplash } from "./images";

type BannerPhoto = { label: string; image: string; position?: string };

/**
 * Fotos que se pueden elegir en la columna Foto de la pestaña Banners. La clave es el nombre
 * sin tildes y en minúscula; la lista desplegable de la planilla (hoja Listas) usa los label.
 */
export const bannerPhotos = {
  promos: { label: "Promos", image: photos.heroPromo, position: "65% 30%" },
  gatos: { label: "Gatos", image: photos.heroCat, position: "65% center" },
  puntos: { label: "Puntos", image: photos.heroPoints, position: "75% center" },
  perros: {
    label: "Perros",
    image: unsplash("photo-1693615775129-f2004d6e3e0b", 1800, 1100, { x: 0.55, y: 0.25 }),
    position: "60% 30%",
  },
  local: { label: "Local", image: unsplash("photo-1780859037342-45befe40367a", 1800, 1100), position: "70% center" },
  "otras mascotas": { label: "Otras mascotas", image: photos.otherPetsHero, position: "60% 35%" },
} satisfies Record<string, BannerPhoto>;

export type BannerPhotoName = keyof typeof bannerPhotos;

export function bannerPhoto(name: BannerPhotoName) {
  const photo = bannerPhotos[name];
  return { image: photo.image, imagePosition: photo.position };
}

// Los textos no nombran montos (como los pesos por punto): copiados a la planilla quedan fijos,
// y no cambiarían si después se cambia ese dato en "Datos del local".
const pointsBanner: Banner = {
  ...bannerPhoto("puntos"),
  eyebrow: "Tienda de puntos",
  title: "Cada compra suma puntos",
  text: "Sumás puntos con cada compra y los canjeás por snacks, juguetes y descuentos.",
  cta: { label: "Conocé la tienda de puntos", href: "/puntos" },
};

// Va en lugar del de la tienda de puntos cuando no se puede comprar en la página.
const localBanner: Banner = {
  ...bannerPhoto("local"),
  eyebrow: "Visitanos",
  title: "Te esperamos en el local",
  text: "Te asesoramos para elegir el mejor alimento para tu mascota. Consultanos por WhatsApp o pasá a vernos.",
  cta: { label: "Ver horarios y dirección", href: "/contacto" },
};

const defaultBanners: Banner[] = [
  // Se muestra solo mientras hay promos (planilla-workbook.ts). No nombra descuentos ni fechas: no sabe cuáles son.
  {
    ...bannerPhoto("promos"),
    eyebrow: "Promos",
    title: "Precios especiales para tu mascota",
    text: "Descuentos por tiempo limitado en productos seleccionados.",
    cta: { label: "Ver promociones", href: "/promociones" },
  },
  {
    ...bannerPhoto("gatos"),
    eyebrow: "Mundo gato",
    title: "Mimos para tu gato",
    text: "Alimentos, piedras sanitarias, camas y colchonetas, con envío a domicilio.",
    cta: { label: "Comprar para gatos", href: "/gatos" },
  },
  pointsBanner,
];

/** Los banners de ejemplo. Sin compras en la página, el de la tienda de puntos se cambia por uno del local. */
export function defaultBannersFor(onlineShop: boolean): Banner[] {
  return onlineShop ? defaultBanners : defaultBanners.map((banner) => (banner === pointsBanner ? localBanner : banner));
}
