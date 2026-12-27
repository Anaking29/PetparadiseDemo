import type { Metadata } from "next";
import { ProductBrowser } from "@/components/product/ProductBrowser";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHero } from "@/components/ui/Section";
import { photos } from "@/data/images";
import { getCategoriesInUse, getCategory, getProductsByCategory, getProductsBySpecies, getStore } from "@/lib/catalog";
import { breadcrumbData, callToAction } from "@/lib/seo";
import { categoryDescription, categoryTitle, speciesLabels } from "@/lib/species";
import type { Species } from "@/lib/types";

const speciesInfo: Record<Species, { pageTitle: string; subtitle: string; image: string; position: string }> = {
  perros: {
    pageTitle: "Alimentos y accesorios para perros",
    subtitle: "Alimentos, snacks y accesorios para tu perro.",
    image: photos.brandsBanner,
    position: "center 40%",
  },
  gatos: {
    pageTitle: "Alimentos y piedras sanitarias para gatos",
    subtitle: "Alimentos, piedras sanitarias y accesorios para tu gato.",
    image: photos.heroCat,
    position: "70% center",
  },
  "otras-mascotas": {
    pageTitle: "Aves, conejos, roedores y granja",
    subtitle: "Semillas para aves, alimento para conejos, viruta para roedores y más.",
    image: photos.otherPetsHero,
    position: "center 32%",
  },
};

type Props = { species: Species; categorySlug?: string };

/** El título y la descripción para Google y para los enlaces compartidos. */
export async function speciesMetadata({ species, categorySlug }: Props): Promise<Metadata> {
  const store = await getStore();
  const category = categorySlug ? getCategory(categorySlug) : undefined;
  const { pageTitle, subtitle } = speciesInfo[species];
  return {
    title: category ? categoryTitle(category, species) : pageTitle,
    description: `${(category && categoryDescription(category, species)) ?? subtitle} ${callToAction(store)}`,
  };
}

export async function SpeciesPage({ species, categorySlug }: Props) {
  const info = speciesInfo[species];
  const label = speciesLabels[species];
  const category = categorySlug ? getCategory(categorySlug) : undefined;
  const [store, products, inUse] = await Promise.all([
    getStore(),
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

  const crumbs = category ? [{ label, href: `/${species}` }, { label: category.name }] : [{ label }];

  return (
    <>
      <JsonLd data={breadcrumbData(store, crumbs)} />
      <PageHero
        title={category ? categoryTitle(category, species) : `Todo para ${label.toLowerCase()}`}
        subtitle={(category && categoryDescription(category, species)) ?? info.subtitle}
        image={category?.image[species] ?? info.image}
        imagePosition={category?.image[species] ? (category.imagePosition?.[species] ?? "center") : info.position}
        crumbs={crumbs}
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
