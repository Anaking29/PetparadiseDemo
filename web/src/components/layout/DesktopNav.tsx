"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronDown, Sparkles, Tag } from "lucide-react";
import { CategoryIcon } from "@/components/icons";
import { useStore } from "@/components/layout/StoreProvider";
import { photos } from "@/data/images";
import { cn } from "@/lib/format";
import type { NavData, NavLink } from "@/lib/nav";
import { allSpecies, speciesLabels } from "@/lib/species";
import type { Species } from "@/lib/types";

type MenuKey = Species | "marcas";

const menuPhotos: Record<Species, string> = {
  perros: photos.menuDog,
  gatos: photos.menuCat,
  "otras-mascotas": photos.menuOtherPets,
};

export function DesktopNav({ nav }: { nav: NavData }) {
  const store = useStore();
  const [open, setOpen] = useState<MenuKey | null>(null);
  const close = () => setOpen(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <nav aria-label="Principal" className="hidden border-t border-white/15 md:block">
      {/* relative: los desplegables se centran bajo la barra entera, no bajo cada ítem, para que en
          tablet no se salgan de la pantalla. flex-wrap: si no entran todos los ítems, pasan a otra fila. */}
      <ul className="container-page relative flex flex-wrap items-center justify-center gap-x-1 lg:gap-x-3">
        {nav.promos && (
          <li>
            <Link href="/promociones" className={topLinkClass}>
              <Tag className="size-4 text-mango-300" aria-hidden="true" />
              Promociones
            </Link>
          </li>
        )}
        {allSpecies.filter((key) => nav.species[key].length > 0).map((key) => (
          <MenuItem key={key} id={key} label={speciesLabels[key]} href={`/${key}`} open={open} setOpen={setOpen}>
            <div className="grid w-[600px] grid-cols-[1fr_210px] gap-4">
              <ul className="grid grid-cols-2 content-start gap-1">
                {nav.species[key].map((item) => (
                  <li key={item.href}>
                    <CategoryLink item={item} onNavigate={close} />
                  </li>
                ))}
              </ul>
              <Link
                href={`/${key}`}
                onClick={close}
                className="group/img relative block min-h-56 overflow-hidden rounded-2xl"
              >
                <Image
                  src={menuPhotos[key]}
                  alt=""
                  fill
                  sizes="210px"
                  className="object-cover transition duration-500 group-hover/img:scale-105"
                />
                <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-brand-950/90 to-transparent p-4 pt-10 font-display text-lg font-semibold text-white">
                  Ver todo para {speciesLabels[key].toLowerCase()} →
                </span>
              </Link>
            </div>
          </MenuItem>
        ))}
        <MenuItem id="marcas" label="Marcas" href="/marcas" open={open} setOpen={setOpen}>
          <div className="w-[460px]">
            <ul className="grid grid-cols-3 gap-1">
              {nav.brands.map((brand) => (
                <li key={brand.href}>
                  <Link
                    href={brand.href}
                    onClick={close}
                    className="block rounded-xl px-3 py-2.5 font-bold text-ink transition hover:bg-brand-50 hover:text-brand-700"
                  >
                    {brand.name}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/marcas"
              onClick={close}
              className="mt-3 block rounded-xl bg-brand-50 px-4 py-3 text-center text-sm font-extrabold text-brand-700 hover:bg-brand-100"
            >
              Ver todas las marcas
            </Link>
          </div>
        </MenuItem>
        {store.onlineShop && (
          <li>
            <Link href="/puntos" className={topLinkClass}>
              <Sparkles className="size-4 text-mango-300" aria-hidden="true" />
              Tienda de puntos
            </Link>
          </li>
        )}
        <li>
          <Link href="/contacto" className={topLinkClass}>
            Contacto
          </Link>
        </li>
      </ul>
    </nav>
  );
}

const topLinkClass =
  "flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-3 font-extrabold transition hover:text-mango-200 focus-visible:outline-2 focus-visible:outline-mango-300";

function MenuItem({
  id,
  label,
  href,
  open,
  setOpen,
  children,
}: {
  id: MenuKey;
  label: string;
  href: string;
  open: MenuKey | null;
  setOpen: (key: MenuKey | null) => void;
  children: React.ReactNode;
}) {
  const isOpen = open === id;
  return (
    <li onMouseEnter={() => setOpen(id)} onMouseLeave={() => setOpen(null)}>
      <div className="flex items-center">
        <Link href={href} className={cn(topLinkClass, "pr-1")} onClick={() => setOpen(null)}>
          {label}
        </Link>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-label={`Abrir menú de ${label}`}
          onClick={() => setOpen(isOpen ? null : id)}
          className="rounded-full p-1.5 pr-3 transition hover:text-mango-200"
        >
          <ChevronDown className={cn("size-4 transition", isOpen && "rotate-180")} aria-hidden="true" />
        </button>
      </div>
      <div
        className={cn(
          "absolute left-1/2 top-full z-50 -translate-x-1/2 pt-1 transition duration-150",
          isOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0",
        )}
      >
        <div className="rounded-3xl bg-white p-4 text-ink shadow-2xl shadow-brand-950/20 ring-1 ring-black/5">
          {children}
        </div>
      </div>
    </li>
  );
}

function CategoryLink({ item, onNavigate }: { item: NavLink; onNavigate: () => void }) {
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className="flex items-center gap-3 rounded-2xl px-3 py-2.5 font-bold transition hover:bg-brand-50 hover:text-brand-700"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
        <CategoryIcon slug={item.slug} className="size-[18px]" />
      </span>
      {item.name}
    </Link>
  );
}
