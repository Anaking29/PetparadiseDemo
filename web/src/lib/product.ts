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

/** Versión grande de la foto (para la ficha del producto). */
export function largeImage(product: Product) {
  return product.image.replace(".400.jpg", ".full.jpg");
}
