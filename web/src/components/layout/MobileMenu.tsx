"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, MessageCircle, Sparkles, Tag, User, X } from "lucide-react";
import { CategoryIcon, WhatsAppIcon } from "@/components/icons";
import { cn } from "@/lib/format";
import type { NavData, NavLink } from "@/lib/nav";
import { allSpecies, speciesLabels } from "@/lib/species";
import type { Species } from "@/lib/types";
import { whatsappLink } from "@/lib/whatsapp";
import { Logo } from "./Logo";
import { useStore } from "./StoreProvider";

export function MobileMenu({ nav }: { nav: NavData }) {
  const store = useStore();
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState<Species | "marcas" | null>(null);
  const close = () => setOpen(false);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      previousFocus?.focus({ preventScroll: true });
    };
  }, [open]);

  // Las mascotas que tienen productos y las marcas (en el menú, las que tienen más productos).
  const sections: { key: Species | "marcas"; label: string; all: string; items: NavLink[] }[] = [
    ...allSpecies
      .filter((key) => nav.species[key].length > 0)
      .map((key) => ({ key, label: speciesLabels[key], all: `/${key}`, items: nav.species[key] })),
    { key: "marcas", label: "Marcas", all: "/marcas", items: nav.brands },
  ];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="-ml-2 rounded-full p-2 transition hover:bg-white/10 md:hidden"
        aria-label="Abrir menú"
      >
        <Menu className="size-6" aria-hidden="true" />
      </button>

      <div
        className={cn("fixed inset-0 z-[70] md:hidden", open ? "visible" : "invisible")}
        role="dialog"
        aria-modal="true"
        aria-label="Menú"
      >
        <div
          className={cn("absolute inset-0 bg-brand-950/50 transition-opacity", open ? "opacity-100" : "opacity-0")}
          onClick={close}
        />
        <div
          className={cn(
            "absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-cream text-ink shadow-2xl transition-transform duration-300",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex items-center justify-between bg-brand-600 px-4 py-3 text-white">
            <Logo name={store.name} className="h-11" />
            <button ref={closeButton} type="button" onClick={close} className="rounded-full p-2 hover:bg-white/10" aria-label="Cerrar menú">
              <X className="size-6" aria-hidden="true" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto p-3" aria-label="Menú móvil">
            {nav.promos && (
              <Link
                href="/promociones"
                onClick={close}
                className="mb-2 flex items-center gap-3 rounded-2xl bg-coral-100 px-4 py-3 font-extrabold text-coral-600"
              >
                <Tag className="size-5" aria-hidden="true" /> Promociones
              </Link>
            )}

            <ul className="divide-y divide-black/5">
              {sections.map(({ key, label, all, items }) => {
                const expanded = section === key;
                return (
                  <li key={key}>
                    <button
                      type="button"
                      onClick={() => setSection(expanded ? null : key)}
                      aria-expanded={expanded}
                      className="flex w-full items-center justify-between px-4 py-3.5 text-left font-display text-lg font-semibold"
                    >
                      {label}
                      <ChevronDown className={cn("size-5 transition", expanded && "rotate-180")} aria-hidden="true" />
                    </button>
                    {expanded && (
                      <ul className="grid gap-1 pb-3">
                        {items.map((item) => (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              onClick={close}
                              className="flex items-center gap-3 rounded-xl px-4 py-2.5 font-semibold hover:bg-brand-50"
                            >
                              {key !== "marcas" && (
                                <CategoryIcon slug={item.slug} className="size-[18px] text-brand-600" />
                              )}
                              {item.name}
                            </Link>
                          </li>
                        ))}
                        <li>
                          <Link href={all} onClick={close} className="block px-4 py-2 text-sm font-extrabold text-brand-700">
                            Ver todo →
                          </Link>
                        </li>
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>

            <div className="mt-2 grid gap-1 border-t border-black/5 pt-3">
              {store.onlineShop && (
                <>
                  <Link href="/puntos" onClick={close} className="flex items-center gap-3 rounded-xl px-4 py-3 font-bold hover:bg-brand-50">
                    <Sparkles className="size-5 text-mango-500" aria-hidden="true" /> Tienda de puntos
                  </Link>
                  <Link href="/cuenta" onClick={close} className="flex items-center gap-3 rounded-xl px-4 py-3 font-bold hover:bg-brand-50">
                    <User className="size-5 text-brand-600" aria-hidden="true" /> Mi cuenta
                  </Link>
                </>
              )}
              <Link href="/contacto" onClick={close} className="flex items-center gap-3 rounded-xl px-4 py-3 font-bold hover:bg-brand-50">
                <MessageCircle className="size-5 text-brand-600" aria-hidden="true" /> Contacto
              </Link>
            </div>
          </nav>

          <div className="border-t border-black/5 p-4">
            <a
              href={whatsappLink(store.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-2xl bg-whatsapp py-3 font-extrabold text-ink transition hover:bg-whatsapp-dark"
            >
              <WhatsAppIcon className="size-5" /> Escribinos por WhatsApp
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
