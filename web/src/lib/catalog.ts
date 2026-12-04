// Acceso a los datos de la planilla (ver planilla-source.ts): productos, datos del local, banners y premios.
// El resto de la página pide esos datos solo a través de estas funciones. Son para el servidor:
// los componentes "use client" leen los datos del local con useStore().
import { categories } from "@/data/categories";
import { loadPlanilla } from "./planilla-source";
import { discountPercent, getBrand, isOnSale } from "./product";
import { normalizeText } from "./format";
import type { Product, Species } from "./types";

export async function getStore() {
  return (await loadPlanilla()).store;
}

export async function getBanners() {
  return (await loadPlanilla()).banners;
}

export async function getRewards() {
  return (await loadPlanilla()).rewards;
}

export async function getProducts() {
  return (await loadPlanilla()).products;
}

export async function getProductsBySpecies(species: Species) {
  return (await getProducts()).filter((product) => product.species === species);
}

export async function getProductsByCategory(species: Species, category: string) {
  return (await getProducts()).filter((product) => product.species === species && product.category === category);
}

export async function getProductBySlug(slug: string) {
  return (await getProducts()).find((product) => product.slug === slug) ?? null;
}

export async function getProductsByBrand(brand: string) {
  return (await getProducts()).filter((product) => product.brand === brand);
}

export async function getPromoProducts() {
  return (await getProducts()).filter(isOnSale).sort((a, b) => discountPercent(b) - discountPercent(a));
}

export async function getBestSellers() {
  return (await getProducts()).filter((product) => product.bestSeller && product.stock > 0);
}

export async function searchProducts(query: string) {
  const words = normalizeText(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  return (await getProducts()).filter((product) => {
    const category = categories.find((c) => c.slug === product.category)?.name ?? "";
    const haystack = normalizeText(
      [product.name, getBrand(product.brand)?.name ?? "", category, product.species, product.description].join(" "),
    );
    return words.every((word) => haystack.includes(word));
  });
}

export async function getRelatedProducts(product: Product, limit = 4) {
  const products = await getProducts();
  const sameCategory = products.filter(
    (p) => p.slug !== product.slug && p.species === product.species && p.category === product.category,
  );
  const sameSpecies = products.filter(
    (p) => p.slug !== product.slug && p.species === product.species && p.category !== product.category,
  );
  return [...sameCategory, ...sameSpecies].slice(0, limit);
}

export function getCategory(slug: string) {
  return categories.find((category) => category.slug === slug);
}

export function categoriesFor(species: Species) {
  return categories.filter((category) => category.species.includes(species));
}
