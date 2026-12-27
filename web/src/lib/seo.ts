// Cómo se ve la página afuera: la foto y los textos de un enlace compartido por WhatsApp, Instagram o Facebook, y los
// datos del local y de los productos que lee Google. Las direcciones salen de store.website.
import type { Metadata } from "next";
import { isOutOfStock, isReadyPhoto } from "./product";
import type { Product, StoreSettings } from "./types";

/** El tamaño que piden WhatsApp y Facebook para mostrar la foto del enlace en grande. */
export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };

/** El nombre de la imagen de todas las páginas que no son de un producto (/fotos/compartir/inicio.jpg). */
export const GENERAL_SHARE_IMAGE = "inicio";

/** "Pet shop en Avellaneda". La ciudad sale de la dirección ("Av. Mitre 1682, Avellaneda"). */
export function storeTagline({ contact }: StoreSettings) {
  const [, ...rest] = contact.address.split(",").map((part) => part.trim());
  const city = rest.find((part) => part && !/\d/.test(part));
  return city ? `Pet shop en ${city}` : "Pet shop online";
}

/** El final de las descripciones: qué se puede hacer en la página. */
export function callToAction({ onlineShop }: StoreSettings) {
  return onlineShop ? "Envíos a domicilio y retiro en el local." : "Mirá los precios y consultanos por WhatsApp.";
}

export function productSummary(store: StoreSettings, product: Product) {
  if (product.description) return product.description;
  const where = `${product.name} en ${store.name}, ${storeTagline(store).replace("Pet", "pet")}.`;
  return store.onlineShop ? `Comprá ${where} ${callToAction(store)}` : `Mirá el precio de ${where} Consultanos por WhatsApp.`;
}

/** Si la foto es la del producto. Una ilustrativa, sin la aclaración, haría creer que es así. */
function hasOwnPhoto(product: Product) {
  return isReadyPhoto(product.image) && !product.illustrativePhoto;
}

/**
 * La foto que se ve al compartir un enlace (la arma app/fotos/compartir). El título y la descripción los pone Next.js,
 * que usa los de la página. Sin el precio: WhatsApp guarda lo que mostró, y quedaría viejo.
 */
export function openGraph(store: StoreSettings, product?: Product): Metadata["openGraph"] {
  const own = product && hasOwnPhoto(product);
  return {
    type: "website",
    siteName: store.name,
    locale: "es_AR",
    images: [
      {
        url: `/fotos/compartir/${own ? product.slug : GENERAL_SHARE_IMAGE}.jpg`,
        alt: own ? product.name : store.name,
        type: "image/jpeg",
        ...SHARE_IMAGE_SIZE,
      },
    ],
  };
}

/** Los datos del local, para que Google los relacione con su ficha de Maps. Sin los horarios, que son texto libre. */
export function storeData({ name, website, whatsapp, contact }: StoreSettings) {
  const [street, ...rest] = contact.address.split(",").map((part) => part.trim());
  return {
    "@context": "https://schema.org",
    "@type": "PetStore",
    "@id": `${website}/#local`,
    name,
    url: website,
    image: `${website}/fotos/compartir/${GENERAL_SHARE_IMAGE}.jpg`,
    telephone: `+${whatsapp.number}`,
    email: contact.email ?? undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: street,
      addressLocality: rest.join(", ") || undefined,
      addressCountry: "AR",
    },
    sameAs: [contact.instagram, contact.facebook].filter(Boolean),
  };
}

/** Va en el inicio, para que en los resultados de Google figure el nombre del local y no solo la dirección de la página. */
export function websiteData({ name, website }: StoreSettings) {
  return { "@context": "https://schema.org", "@type": "WebSite", name, url: `${website}/` };
}

/** Un producto con su precio, para que Google lo muestre en los resultados. */
export function productData(store: StoreSettings, product: Product) {
  const url = `${store.website}/producto/${product.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: productSummary(store, product),
    image: hasOwnPhoto(product) ? `${store.website}${product.image}` : undefined,
    brand: product.brand && { "@type": "Brand", name: product.brand.name },
    offers: {
      "@type": "Offer",
      url,
      price: product.price,
      priceCurrency: "ARS",
      priceValidUntil: product.promo?.until,
      availability: `https://schema.org/${isOutOfStock(product) ? "OutOfStock" : "InStock"}`,
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": `${store.website}/#local` },
    },
  };
}

/** El camino hasta la página ("Perros › Alimento seco"), que Google muestra en lugar de la dirección. */
export function breadcrumbData({ website }: StoreSettings, items: { label: string; href?: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ label: "Inicio", href: "/" }, ...items].map(({ label, href }, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: label,
      item: href && new URL(href, website).href,
    })),
  };
}
