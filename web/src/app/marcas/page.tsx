import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/ui/Section";
import { brands } from "@/data/brands";
import { photos } from "@/data/images";
import { getProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Marcas",
  description: "Todas las marcas de alimentos y accesorios para perros y gatos.",
};

export default async function MarcasPage() {
  const products = await getProducts();
  return (
    <>
      <PageHero
        title="Nuestras marcas"
        subtitle="Trabajamos con las marcas que más eligen los veterinarios y las familias."
        image={photos.brandsBanner}
        imagePosition="center 40%"
        crumbs={[{ label: "Marcas" }]}
      />
      <section className="container-page mt-8">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {brands.map((brand) => {
            const count = products.filter((product) => product.brand === brand.slug).length;
            return (
              <li key={brand.slug}>
                <Link
                  href={`/marcas/${brand.slug}`}
                  className="group flex h-40 flex-col items-center justify-center gap-2 rounded-3xl bg-white shadow-sm ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <span className="font-display text-3xl font-bold" style={{ color: brand.color }}>
                    {brand.name}
                  </span>
                  <span className="text-sm font-semibold text-gray-500 group-hover:text-brand-700">
                    {count} {count === 1 ? "producto" : "productos"} →
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
