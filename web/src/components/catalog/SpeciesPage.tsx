import { ProductBrowser } from "@/components/product/ProductBrowser";
import { PageHero } from "@/components/ui/Section";
import { photos } from "@/data/images";
import { categoriesFor, getCategory, getProductsByCategory, getProductsBySpecies } from "@/lib/catalog";
import type { Species } from "@/lib/types";

const speciesInfo: Record<Species, { label: string; subtitle: string; image: string; position: string }> = {
  perros: {
    label: "Perros",
    subtitle: "Alimentos, snacks, juguetes y accesorios para tu perro.",
    image: photos.brandsBanner,
    position: "center 40%",
  },
  gatos: {
    label: "Gatos",
    subtitle: "Alimentos, snacks, piedras sanitarias y accesorios para tu gato.",
    image: photos.heroCat,
    position: "70% center",
  },
};

export async function SpeciesPage({ species, categorySlug }: { species: Species; categorySlug?: string }) {
  const info = speciesInfo[species];
  const category = categorySlug ? getCategory(categorySlug) : undefined;
  const products = categorySlug
    ? await getProductsByCategory(species, categorySlug)
    : await getProductsBySpecies(species);

  const chips = [
    { label: "Todo", href: `/${species}`, active: !categorySlug },
    ...categoriesFor(species).map((c) => ({ label: c.name, href: `/${species}/${c.slug}`, active: c.slug === categorySlug })),
  ];

  return (
    <>
      <PageHero
        title={category ? `${category.name} para ${species}` : `Todo para ${species}`}
        subtitle={category?.description ?? info.subtitle}
        image={category?.image[species] ?? info.image}
        imagePosition={category ? (category.imagePosition?.[species] ?? "center") : info.position}
        crumbs={category ? [{ label: info.label, href: `/${species}` }, { label: category.name }] : [{ label: info.label }]}
      />
      <section className="container-page mt-8">
        <ProductBrowser products={products} categoryChips={chips} />
      </section>
    </>
  );
}
