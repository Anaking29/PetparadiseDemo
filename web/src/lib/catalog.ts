// Acceso a los datos de la planilla (ver planilla-source.ts): productos, datos del local, banners y premios.
// El resto de la página pide esos datos solo a través de estas funciones. Son para el servidor:
// los componentes "use client" leen los datos del local con useStore().
import { brandColor, brands } from "@/data/brands";
import { categories } from "@/data/categories";
import { loadPlanilla } from "./planilla-source";
import { discountPercent, isOnSale, isOutOfStock } from "./product";
import { normalizeText } from "./format";
import { speciesLabels } from "./species";
import type { Product, Species } from "./types";

export async function getStore() {
  return (await loadPlanilla()).store;
}

/** La versión de la planilla de Google con la que se arma la página. null si los datos salen del archivo del proyecto. */
export async function getDataVersion() {
  const data = await loadPlanilla();
  return "version" in data ? data.version : null;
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

/** El código de Google Drive de una foto de la planilla. null si esa foto no está (o si ya la cambiaron). */
export async function getDrivePhotoId(src: string) {
  const { drivePhotos } = await loadPlanilla();
  return Object.hasOwn(drivePhotos, src) ? drivePhotos[src] : null;
}

export async function getProductsBySpecies(species: Species) {
  return (await getProducts()).filter((product) => product.species.includes(species));
}

export async function getProductsByCategory(species: Species, category: string) {
  return (await getProducts()).filter((product) => product.species.includes(species) && product.category === category);
}

/** Las categorías de una mascota que tienen productos: las vacías no se muestran en los menús. */
export async function getCategoriesInUse(species: Species) {
  const products = await getProductsBySpecies(species);
  return categoriesFor(species).filter((category) => products.some((product) => product.category === category.slug));
}

/** Todas las marcas y cuántos productos publicados tiene cada una: las de data/brands.ts y las nuevas de la planilla. */
export async function getBrands() {
  const found = new Map(brands.map((brand) => [brand.slug, { ...brand, count: 0 }]));
  for (const { brand } of await getProducts()) {
    if (!brand) continue;
    const entry = found.get(brand.slug) ?? { ...brand, color: brandColor(brand.slug), count: 0 };
    entry.count++;
    found.set(brand.slug, entry);
  }
  return [...found.values()];
}

export async function getBrandBySlug(slug: string) {
  return (await getBrands()).find((brand) => brand.slug === slug) ?? null;
}

/** Las marcas con productos publicados, de la que tiene más a la que tiene menos. */
export async function getBrandsInUse() {
  const inUse = (await getBrands()).filter((brand) => brand.count > 0);
  return inUse.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "es"));
}

export async function getProductBySlug(slug: string) {
  return (await getProducts()).find((product) => product.slug === slug) ?? null;
}

export async function getProductsByBrand(brand: string) {
  return (await getProducts()).filter((product) => product.brand?.slug === brand);
}

export async function getPromoProducts() {
  return (await getProducts()).filter(isOnSale).sort((a, b) => discountPercent(b) - discountPercent(a));
}

export async function getBestSellers() {
  return (await getProducts()).filter((product) => product.bestSeller && !isOutOfStock(product));
}

export async function searchProducts(query: string) {
  const words = normalizeText(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  return (await getProducts()).filter((product) => {
    const category = categories.find((c) => c.slug === product.category)?.name ?? "";
    const species = product.species.map((s) => speciesLabels[s]).join(" ");
    const haystack = normalizeText(
      [product.name, product.brand?.name ?? "", category, species, product.description].join(" "),
    );
    return words.every((word) => haystack.includes(word));
  });
}

export async function getRelatedProducts(product: Product, limit = 4) {
  const products = await getProducts();
  const shareSpecies = (p: Product) => p.slug !== product.slug && p.species.some((s) => product.species.includes(s));
  const sameCategory = products.filter((p) => shareSpecies(p) && p.category === product.category);
  const sameSpecies = products.filter((p) => shareSpecies(p) && p.category !== product.category);
  return [...sameCategory, ...sameSpecies].slice(0, limit);
}

export function getCategory(slug: string) {
  return categories.find((category) => category.slug === slug);
}

export function categoriesFor(species: Species) {
  return categories.filter((category) => category.species.includes(species));
}
