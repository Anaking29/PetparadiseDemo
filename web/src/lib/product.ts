// Funciones chicas sobre un producto. Se pueden usar en el servidor y en el navegador.
// Las que dependen de los datos del local los reciben: en el servidor salen de getStore()
// y en el navegador de useStore().
import { brands } from "@/data/brands";
import { categories } from "@/data/categories";
import type { Product, StoreSettings } from "./types";

export function getBrand(slug?: string) {
  return slug ? brands.find((brand) => brand.slug === slug) : undefined;
}

export function getCategoryName(slug: string) {
  return categories.find((category) => category.slug === slug)?.name ?? "";
}

/** Sin stock solo si la planilla dice 0: sin dato de stock, el producto está disponible. */
export function isOutOfStock(product: Pick<Product, "stock">) {
  return product.stock !== undefined && product.stock <= 0;
}

/** Las unidades que quedan, solo si son pocas (5 o menos), para avisar "¡Últimas unidades!". */
export function unitsLeft(product: Pick<Product, "stock">) {
  return product.stock !== undefined && product.stock > 0 && product.stock <= 5 ? product.stock : null;
}

/** Lo máximo que se puede pedir: el stock, o 99 si la planilla no lo dice. */
export function maxQuantity(product: Pick<Product, "stock">) {
  return product.stock ?? 99;
}

export function isOnSale(product: Product) {
  return product.listPrice !== undefined && product.listPrice > product.price;
}

export function discountPercent(product: Product) {
  if (!isOnSale(product)) return 0;
  return Math.round((1 - product.price / product.listPrice!) * 100);
}

export function pricePerKg(product: Product) {
  return product.weightKg ? Math.round(product.price / product.weightKg) : null;
}

export function pointsFor(amount: number, points: StoreSettings["points"]) {
  return Math.floor(amount / points.pesosPerPoint);
}

export function hasFreeShipping(amount: number, shipping: StoreSettings["shipping"]) {
  return shipping.freeFrom !== null && amount >= shipping.freeFrom;
}

export function installmentValue(amount: number, installments: StoreSettings["installments"]) {
  return installments ? Math.round(amount / installments.count) : null;
}

/** Las .webp de public/productos ya están preparadas para la página: livianas y del tamaño justo. */
export function isReadyPhoto(src: string) {
  return src.startsWith("/productos/") && src.endsWith(".webp");
}

/** La aclaración que va debajo de la foto en la ficha del producto. Null si no hace falta ninguna. */
export function photoNote(product: Pick<Product, "image" | "illustrativePhoto" | "category">) {
  if (!product.image.startsWith("/productos/")) return null;
  // Acá elegir mal el peso importa, y las marcas suelen dar la foto de una sola presentación.
  if (product.category === "antiparasitarios") {
    return `${product.illustrativePhoto ? "Foto ilustrativa" : "Imagen de referencia"}: la caja cambia según el peso del animal. El que corresponde es el que dice el nombre del producto.`;
  }
  if (product.illustrativePhoto) return "Foto ilustrativa: el producto puede ser distinto. Consultanos y te contamos cómo es.";
  if (["accesorios", "juguetes"].includes(product.category)) return null;
  return "Imagen de referencia. El envase puede cambiar según el tamaño.";
}

/** Versión grande de la foto (para la ficha del producto). */
export function largeImage(product: Product) {
  return product.image.replace(".400.jpg", ".full.jpg");
}
