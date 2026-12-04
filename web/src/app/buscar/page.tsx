import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Search } from "lucide-react";
import { ProductGrid } from "@/components/product/ProductGrid";
import { Breadcrumbs } from "@/components/ui/Section";
import { searchProducts } from "@/lib/catalog";

export const metadata: Metadata = { title: "Buscar" };

export default function BuscarPage({ searchParams }: PageProps<"/buscar">) {
  return (
    <section className="container-page pt-6">
      <Breadcrumbs items={[{ label: "Buscar" }]} />
      <Suspense fallback={<ResultsSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/buscar">, "searchParams">) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim() ?? "";
  const results = await searchProducts(query);

  return (
    <>
      <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">
        {query ? (
          <>
            Resultados para <span className="text-brand-700">“{query}”</span>
          </>
        ) : (
          "¿Qué estás buscando?"
        )}
      </h1>
      {query && (
        <p className="mt-1 text-gray-600">
          {results.length} {results.length === 1 ? "producto encontrado" : "productos encontrados"}
        </p>
      )}
      <div className="mt-8">
        {results.length > 0 ? (
          <ProductGrid products={results} />
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-3xl bg-white px-6 py-16 text-center ring-1 ring-black/5">
            <Search className="size-10 text-brand-300" aria-hidden="true" />
            <p className="font-display text-xl font-semibold">
              {query ? "No encontramos productos con esa búsqueda" : "Escribí el nombre de un producto o una marca"}
            </p>
            <p className="text-gray-600">Probá con otras palabras, por ejemplo “gato”, “snacks” o “Pedigree”.</p>
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              <Link href="/perros" className="rounded-xl bg-brand-600 px-5 py-2.5 font-extrabold text-white hover:bg-brand-700">
                Ver perros
              </Link>
              <Link href="/gatos" className="rounded-xl bg-brand-600 px-5 py-2.5 font-extrabold text-white hover:bg-brand-700">
                Ver gatos
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function ResultsSkeleton() {
  return (
    <div className="mt-4 animate-pulse">
      <div className="h-9 w-72 rounded-xl bg-black/5" />
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="aspect-[3/4] rounded-card bg-black/5" />
        ))}
      </div>
    </div>
  );
}
