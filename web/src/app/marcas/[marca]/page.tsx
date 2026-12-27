import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductBrowser } from "@/components/product/ProductBrowser";
import { JsonLd } from "@/components/ui/JsonLd";
import { Breadcrumbs } from "@/components/ui/Section";
import { getBrandBySlug, getBrands, getProductsByBrand, getStore } from "@/lib/catalog";
import { keepNotFoundBriefly } from "@/lib/not-found";
import { breadcrumbData, callToAction } from "@/lib/seo";

// Como en las fichas de los productos: la primera visita a una marca nueva de la planilla espera a que se arme su página.
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const brands = await getBrands();
  return brands.map((brand) => ({ marca: brand.slug }));
}

export async function generateMetadata({ params }: PageProps<"/marcas/[marca]">): Promise<Metadata> {
  const { marca } = await params;
  const brand = await getBrandBySlug(marca);
  if (!brand) return { title: "Marca no encontrada" };
  const store = await getStore();
  return { title: `Productos ${brand.name}`, description: `Productos de ${brand.name} en ${store.name}. ${callToAction(store)}` };
}

export default async function MarcaPage({ params }: PageProps<"/marcas/[marca]">) {
  const { marca } = await params;
  const brand = await getBrandBySlug(marca);
  if (!brand) {
    await keepNotFoundBriefly();
    notFound();
  }
  const [store, products] = await Promise.all([getStore(), getProductsByBrand(brand.slug)]);
  const crumbs = [{ label: "Marcas", href: "/marcas" }, { label: brand.name }];

  return (
    <>
      <JsonLd data={breadcrumbData(store, crumbs)} />
      <section className="container-page pt-6">
        <Breadcrumbs items={crumbs} />
        <div className="mt-4 flex flex-col items-start gap-2 rounded-3xl bg-white px-6 py-10 shadow-sm ring-1 ring-black/5 sm:px-10">
          <span className="text-sm font-extrabold uppercase tracking-widest text-gray-400">Marca</span>
          <h1 className="font-display text-5xl font-bold [overflow-wrap:anywhere]" style={{ color: brand.color }}>
            {brand.name}
          </h1>
          <p className="text-gray-600">Todos los productos de {brand.name} que tenemos en el local.</p>
        </div>
      </section>
      <section className="container-page mt-8">
        <ProductBrowser
          products={products}
          showBrandFilter={false}
          showSpeciesFilter
          emptyText={`Por ahora no tenemos productos de ${brand.name} en la página. Consultanos por WhatsApp.`}
        />
      </section>
    </>
  );
}
