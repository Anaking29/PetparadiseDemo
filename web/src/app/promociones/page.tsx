import type { Metadata } from "next";
import { ProductBrowser } from "@/components/product/ProductBrowser";
import { PageHero } from "@/components/ui/Section";
import { photos } from "@/data/images";
import { getPromoProducts } from "@/lib/catalog";
import { promoSummary } from "@/lib/product";

export const metadata: Metadata = {
  title: "Promociones",
  description: "Descuentos en alimentos, snacks y accesorios para tu mascota.",
};

export default async function PromocionesPage() {
  const products = await getPromoProducts();
  const { headline, period } = promoSummary(products);
  return (
    <>
      <PageHero
        title="Promociones"
        // Sin promos vigentes no anuncia descuentos: la lista avisa que no hay promociones.
        // Sin "hasta agotar stock": la ley pide decir cuántas unidades hay, y la planilla no lo sabe siempre.
        subtitle={
          products.length > 0
            ? `${headline} en productos seleccionados, ${period ?? "por tiempo limitado: cada uno dice hasta cuándo vale"}.`
            : undefined
        }
        image={photos.promoBanner}
        imagePosition="center 35%"
        crumbs={[{ label: "Promociones" }]}
      />
      <section className="container-page mt-8">
        <ProductBrowser
          products={products}
          showSpeciesFilter
          initialSort="descuento"
          emptyText="No hay promociones en este momento. ¡Volvé pronto!"
        />
      </section>
    </>
  );
}
