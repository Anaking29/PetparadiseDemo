import { ProductBrowser } from "@/components/product/ProductBrowser";
import { PageHero } from "@/components/ui/Section";
import { photos } from "@/data/images";
import { getCategoriesInUse, getCategory, getProductsByCategory, getProductsBySpecies } from "@/lib/catalog";
import { categoryDescription, categoryTitle, speciesLabels } from "@/lib/species";
import type { Species } from "@/lib/types";

const speciesInfo: Record<Species, { subtitle: string; image: string; position: string }> = {
  perros: {
    subtitle: "Alimentos, snacks y accesorios para tu perro.",
    image: photos.brandsBanner,
    position: "center 40%",
  },
  gatos: {
    subtitle: "Alimentos, piedras sanitarias y accesorios para tu gato.",
    image: photos.heroCat,
    position: "70% center",
  },
  "otras-mascotas": {
    subtitle: "Semillas para aves, alimento para conejos, viruta para roedores y más.",
    image: photos.otherPetsHero,
    position: "center 32%",
  },
};

export async function SpeciesPage({ species, categorySlug }: { species: Species; categorySlug?: string }) {
  const info = speciesInfo[species];
  const label = speciesLabels[species];
  const category = categorySlug ? getCategory(categorySlug) : undefined;
  const [products, inUse] = await Promise.all([
    categorySlug ? getProductsByCategory(species, categorySlug) : getProductsBySpecies(species),
    getCategoriesInUse(species),
  ]);

  // Solo las categorías con productos (y la que se está viendo, aunque esté vacía).
  const chips = [
    { label: "Todo", href: `/${species}`, active: !categorySlug },
    ...inUse
      .concat(category && !inUse.includes(category) ? [category] : [])
      .map((c) => ({ label: c.name, href: `/${species}/${c.slug}`, active: c.slug === categorySlug })),
  ];

  return (
    <>
      <PageHero
        title={category ? categoryTitle(category, species) : `Todo para ${label.toLowerCase()}`}
        subtitle={(category && categoryDescription(category, species)) ?? info.subtitle}
        image={category?.image[species] ?? info.image}
        imagePosition={category?.image[species] ? (category.imagePosition?.[species] ?? "center") : info.position}
        crumbs={category ? [{ label, href: `/${species}` }, { label: category.name }] : [{ label }]}
      />
      <section className="container-page mt-8">
        <ProductBrowser
          products={products}
          categoryChips={chips}
          emptyText="Todavía no hay productos en esta sección. Escribinos por WhatsApp y te ayudamos."
        />
      </section>
    </>
  );
}
