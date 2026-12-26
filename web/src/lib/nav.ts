// Los menús del encabezado. Salen de los productos publicados: una categoría o una mascota sin productos
// no aparece, y los enlaces a Promociones y a Puntos solo están si hay.
import { getBrandsInUse, getCategoriesInUse, getPromoProducts } from "./catalog";
import { pointsEnabled } from "./puntos-source";
import { allSpecies } from "./species";
import type { Species } from "./types";

export type NavLink = { name: string; href: string; slug: string };

export type NavData = {
  /** Las categorías con productos de cada mascota. Sin ninguna, esa mascota no va en el menú. */
  species: Record<Species, NavLink[]>;
  /** Las marcas con más productos, en orden alfabético (en el menú no entran todas). */
  brands: NavLink[];
  /** Si hay productos en promoción. */
  promos: boolean;
  /** Si los puntos están prendidos. */
  points: boolean;
};

/** Cuántas marcas entran en el menú Marcas. Todas están en la página /marcas. */
const MENU_BRANDS = 12;

export async function getNavData(): Promise<NavData> {
  const [inUse, brands, promos] = await Promise.all([
    Promise.all(allSpecies.map((species) => getCategoriesInUse(species))),
    getBrandsInUse(),
    getPromoProducts(),
  ]);
  const species = Object.fromEntries(
    allSpecies.map((key, i) => [
      key,
      inUse[i].map((category) => ({ name: category.name, href: `/${key}/${category.slug}`, slug: category.slug })),
    ]),
  ) as Record<Species, NavLink[]>;
  return {
    species,
    brands: brands
      .slice(0, MENU_BRANDS)
      .sort((a, b) => a.name.localeCompare(b.name, "es"))
      .map((brand) => ({ name: brand.name, href: `/marcas/${brand.slug}`, slug: brand.slug })),
    promos: promos.length > 0,
    points: pointsEnabled(),
  };
}
