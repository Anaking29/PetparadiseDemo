import type { Metadata } from "next";
import { ProductBrowser } from "@/components/product/ProductBrowser";
import { PageHero } from "@/components/ui/Section";
import { photos } from "@/data/images";
import { getPromoProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Promociones",
  description: "Descuentos en alimentos, snacks, juguetes y accesorios para perros y gatos.",
};

export default async function PromocionesPage() {
  const products = await getPromoProducts();
  return (
    <>
      <PageHero
        title="Promociones"
        subtitle="Descuentos de la semana en alimentos, snacks y accesorios. ¡Hasta agotar stock!"
        image={photos.promoBanner}
        imagePosition="center 35%"
        crumbs={[{ label: "Promociones" }]}
      />
      <section className="container-page mt-8">
        <ProductBrowser products={products} showSpeciesFilter initialSort="descuento" />
      </section>
    </>
  );
}
