import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Search } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { ProductBrowser } from "@/components/product/ProductBrowser";
import { Breadcrumbs } from "@/components/ui/Section";
import { getStore, searchProducts } from "@/lib/catalog";
import { cn } from "@/lib/format";
import type { SearchResult } from "@/lib/search";
import { allSpecies, speciesLabels } from "@/lib/species";
import { searchQuestion, whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Buscar", robots: { index: false } };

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
  const [store, result] = await Promise.all([getStore(), searchProducts(query)]);
  const askLink = whatsappLink(store.whatsapp, searchQuestion(store.name, query));
  const notice = searchNotice(result);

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
      {result.products.length > 0 && notice && (
        <p className="mt-3 max-w-3xl text-gray-700">
          {notice.text}{" "}
          {notice.canAsk && (
            <a href={askLink} target="_blank" rel="noopener noreferrer" className="font-extrabold text-brand-700 hover:underline">
              Preguntanos por WhatsApp si lo tenemos
            </a>
          )}
        </p>
      )}
      <div className="mt-8">
        {result.products.length > 0 ? (
          // key: con otra búsqueda, los filtros empiezan de cero.
          <ProductBrowser key={query} products={result.products} showSpeciesFilter />
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-3xl bg-white px-6 py-16 text-center ring-1 ring-black/5">
            <Search className="size-10 text-brand-300" aria-hidden="true" />
            <p className="font-display text-xl font-semibold">
              {query ? "No lo encontramos en la página" : "Escribí el nombre de un producto o una marca"}
            </p>
            <p className="max-w-md text-gray-600">
              {query
                ? "Puede que lo tengamos en el local: preguntanos. También podés probar con otras palabras."
                : "Por ejemplo “comida para gatos”, “piedritas” o “Pedigree”."}
            </p>
            {query && (
              <a
                href={askLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 flex items-center gap-2 rounded-2xl bg-whatsapp px-6 py-3.5 font-extrabold text-ink transition hover:bg-whatsapp-dark"
              >
                <WhatsAppIcon className="size-5" /> Preguntar por WhatsApp
              </a>
            )}
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              {allSpecies.map((species) => (
                <Link
                  key={species}
                  href={`/${species}`}
                  className={cn(
                    "rounded-xl px-5 py-2.5 font-extrabold transition",
                    // Si buscó algo que no está, el botón que se destaca es el de WhatsApp.
                    query ? "bg-white text-brand-700 ring-1 ring-black/10 hover:bg-brand-50" : "bg-brand-600 text-white hover:bg-brand-700",
                  )}
                >
                  Ver {speciesLabels[species].toLowerCase()}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

/** Lo que hay que aclarar cuando lo que se muestra no es justo lo que buscó. */
function searchNotice({ similar, missing, partial, corrected }: SearchResult) {
  const quote = (words: string[]) => words.map((word) => `“${word}”`).join(" ni ");
  if (similar.length > 0) return { text: `No tenemos ${quote(similar)} en la página, pero esto puede servirte.`, canAsk: true };
  if (missing.length > 0) return { text: `No encontramos nada con ${quote(missing)}. Esto es lo más parecido.`, canAsk: true };
  if (partial === "words") return { text: "Ningún producto tiene todo lo que buscás. Estos son los más parecidos.", canAsk: true };
  if (partial === "weight") return { text: "No tenemos ese peso en la página. Estos son los más parecidos.", canAsk: true };
  if (corrected) return { text: `Te mostramos los resultados de “${corrected}”.`, canAsk: false };
  return null;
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
