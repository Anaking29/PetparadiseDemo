import type { MetadataRoute } from "next";
import { getBrandsInUse, getCategoriesInUse, getProducts, getPromoProducts, getStore } from "@/lib/catalog";
import { pointsEnabled } from "@/lib/puntos-source";
import { allSpecies } from "@/lib/species";

/** La lista de páginas para Google. Las que están vacías (una categoría sin productos, por ejemplo) no van. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [store, products, brands, promos] = await Promise.all([getStore(), getProducts(), getBrandsInUse(), getPromoProducts()]);
  const sections = await Promise.all(
    allSpecies.map(async (species) => {
      const categories = await getCategoriesInUse(species);
      return categories.length > 0 ? [`/${species}`, ...categories.map(({ slug }) => `/${species}/${slug}`)] : [];
    }),
  );
  const pages = [
    "",
    ...sections.flat(),
    ...(promos.length > 0 ? ["/promociones"] : []),
    "/marcas",
    ...brands.map(({ slug }) => `/marcas/${slug}`),
    ...(pointsEnabled() ? ["/puntos"] : []),
    "/contacto",
    ...products.map(({ slug }) => `/producto/${slug}`),
  ];
  return pages.map((page) => ({ url: `${store.website}${page}` }));
}
