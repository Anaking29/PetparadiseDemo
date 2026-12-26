import Form from "next/form";
import Link from "next/link";
import { Search, Sparkles } from "lucide-react";
import { CartButton } from "@/components/cart/CartButton";
import { getStore } from "@/lib/catalog";
import { getNavData } from "@/lib/nav";
import { cn } from "@/lib/format";
import { DesktopNav } from "./DesktopNav";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";

export async function Header() {
  const [store, navData] = await Promise.all([getStore(), getNavData()]);
  return (
    <header className="sticky top-0 z-40 bg-brand-600 text-white shadow-lg shadow-brand-950/10">
      {/*
        A lo ancho de la pantalla: el logo contra la izquierda y el buscador en el centro, alineado con el menú.
        Los costados ocupan lo mismo (flex-1 desde 0) para que el buscador quede centrado haya o no carrito.
      */}
      <div className="flex items-center gap-2 px-4 py-2 sm:px-6 md:gap-8 lg:px-8">
        <div className="flex flex-1 items-center gap-2 md:basis-0">
          <MobileMenu nav={navData} />
          <Link href="/" aria-label={`${store.name}, ir al inicio`} className="shrink-0">
            <Logo name={store.name} loading="eager" className="h-12 md:h-16" />
          </Link>
        </div>
        {/*
          Más angosto que la fila, para que entre centrado. En tablet deja de cada lado el lugar del logo
          (unos 100 px) y el espacio de 32 px (16,5rem en total); desde lg, un ancho fijo.
        */}
        <SearchBar className="hidden md:flex md:max-w-[calc(100%-16.5rem)] lg:max-w-lg xl:max-w-xl" />
        <div className="flex items-center justify-end gap-1 md:flex-1 md:basis-0">
          {/* En la compu, los puntos están en el menú. */}
          {navData.points && (
            <Link
              href="/puntos"
              className="flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-2 text-sm font-extrabold transition hover:bg-white/25 md:hidden"
            >
              <Sparkles className="size-4 text-mango-300" aria-hidden="true" /> Mis puntos
            </Link>
          )}
          {store.onlineShop && <CartButton />}
        </div>
      </div>
      <div className="px-4 pb-3 md:hidden">
        <SearchBar />
      </div>
      <DesktopNav nav={navData} />
    </header>
  );
}

function SearchBar({ className }: { className?: string }) {
  return (
    <Form action="/buscar" role="search" className={cn("relative flex w-full", className)}>
      <Search
        className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-brand-700/60"
        aria-hidden="true"
      />
      <input
        name="q"
        type="search"
        placeholder="Buscá productos o marcas…"
        aria-label="Buscar productos"
        className="h-11 w-full rounded-full bg-white pl-12 pr-24 text-[15px] text-ink outline-none ring-3 ring-transparent transition placeholder:text-gray-400 focus:ring-mango-300"
      />
      <button
        type="submit"
        className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-mango-400 px-4 py-2 text-sm font-extrabold text-ink transition hover:bg-mango-300"
      >
        Buscar
      </button>
    </Form>
  );
}
