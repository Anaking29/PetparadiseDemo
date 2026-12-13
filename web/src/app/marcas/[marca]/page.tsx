import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductBrowser } from "@/components/product/ProductBrowser";
import { Breadcrumbs } from "@/components/ui/Section";
import { brands } from "@/data/brands";
import { getProductsByBrand } from "@/lib/catalog";
import { getBrand } from "@/lib/product";

export async function generateStaticParams() {
  return brands.map((brand) => ({ marca: brand.slug }));
}

export async function generateMetadata({ params }: PageProps<"/marcas/[marca]">): Promise<Metadata> {
  const { marca } = await params;
  const brand = getBrand(marca);
  return { title: brand ? `${brand.name}` : "Marcas" };
}

export default async function MarcaPage({ params }: PageProps<"/marcas/[marca]">) {
  const { marca } = await params;
  const brand = getBrand(marca);
  if (!brand) notFound();
  const products = await getProductsByBrand(brand.slug);

  return (
    <>
      <section className="container-page pt-6">
        <Breadcrumbs items={[{ label: "Marcas", href: "/marcas" }, { label: brand.name }]} />
        <div className="mt-4 flex flex-col items-start gap-2 rounded-3xl bg-white px-6 py-10 shadow-sm ring-1 ring-black/5 sm:px-10">
          <span className="text-sm font-extrabold uppercase tracking-widest text-gray-400">Marca</span>
          <h1 className="font-display text-5xl font-bold" style={{ color: brand.color }}>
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
