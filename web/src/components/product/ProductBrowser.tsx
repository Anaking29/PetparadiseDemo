"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PawPrint, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/format";
import { discountPercent, getBrand, isOnSale, isOutOfStock } from "@/lib/product";
import { allSpecies, speciesLabels } from "@/lib/species";
import type { Product, Species } from "@/lib/types";
import { ProductGrid } from "./ProductGrid";

/** Cuántos productos se muestran de entrada, y cuántos más con cada "Ver más". */
const PAGE_SIZE = 24;

type SortKey = "relevancia" | "menor-precio" | "mayor-precio" | "descuento";

const sortLabels: Record<SortKey, string> = {
  relevancia: "Más relevantes",
  "menor-precio": "Menor precio",
  "mayor-precio": "Mayor precio",
  descuento: "Mayor descuento",
};

export type CategoryChip = { label: string; href: string; active: boolean };

export function ProductBrowser({
  products,
  categoryChips,
  showSpeciesFilter = false,
  showBrandFilter = true,
  initialSort = "relevancia",
  emptyText = "Todavía no hay productos acá.",
}: {
  products: Product[];
  categoryChips?: CategoryChip[];
  showSpeciesFilter?: boolean;
  showBrandFilter?: boolean;
  initialSort?: SortKey;
  /** Lo que se muestra si no hay ningún producto (sin filtros). */
  emptyText?: string;
}) {
  const [sort, setSort] = useState<SortKey>(initialSort);
  const [onlyPromo, setOnlyPromo] = useState(false);
  const [onlyStock, setOnlyStock] = useState(false);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [species, setSpecies] = useState<Species | "todos">("todos");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const brandOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const product of products) {
      if (product.brand) counts.set(product.brand, (counts.get(product.brand) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([slug, count]) => ({ slug, count, name: getBrand(slug)?.name ?? slug }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [products]);

  // El filtro de mascota ofrece solo las que tienen productos en la lista.
  const speciesOptions = useMemo(
    () => allSpecies.filter((option) => products.some((product) => product.species.includes(option))),
    [products],
  );
  const canFilterPromo = onlyPromo || products.some(isOnSale);
  const canFilterStock = onlyStock || products.some(isOutOfStock);
  const showSpecies = showSpeciesFilter && speciesOptions.length > 1;
  const showBrands = showBrandFilter && brandOptions.length > 1;
  // Sin nada para filtrar (por ejemplo, pocos productos sin marca), no hay panel de filtros.
  const hasFilterPanel = showSpecies || canFilterPromo || canFilterStock || showBrands;

  const filtered = useMemo(() => {
    const list = products.filter(
      (product) =>
        (!onlyPromo || isOnSale(product)) &&
        (!onlyStock || !isOutOfStock(product)) &&
        (species === "todos" || product.species.includes(species)) &&
        (selectedBrands.length === 0 || (product.brand !== undefined && selectedBrands.includes(product.brand))),
    );
    const sorted = [...list];
    if (sort === "menor-precio") sorted.sort((a, b) => a.price - b.price);
    if (sort === "mayor-precio") sorted.sort((a, b) => b.price - a.price);
    if (sort === "descuento") sorted.sort((a, b) => discountPercent(b) - discountPercent(a));
    // Los productos sin stock siempre van al final.
    return sorted.sort((a, b) => Number(isOutOfStock(a)) - Number(isOutOfStock(b)));
  }, [products, onlyPromo, onlyStock, species, selectedBrands, sort]);

  // Con muchos productos se muestran de a PAGE_SIZE. Al cambiar un filtro o la lista, se vuelve a empezar.
  const listKey = [products.length, products[0]?.sku, onlyPromo, onlyStock, species, sort, ...selectedBrands].join("|");
  const [shown, setShown] = useState({ key: listKey, count: PAGE_SIZE });
  const visibleCount = shown.key === listKey ? shown.count : PAGE_SIZE;
  const visible = filtered.slice(0, visibleCount);

  const hasFilters = onlyPromo || onlyStock || species !== "todos" || selectedBrands.length > 0;

  function toggleBrand(slug: string) {
    setSelectedBrands((current) => (current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug]));
  }

  function resetFilters() {
    setOnlyPromo(false);
    setOnlyStock(false);
    setSpecies("todos");
    setSelectedBrands([]);
  }

  return (
    <div>
      {categoryChips && categoryChips.length > 0 && (
        <div className="no-scrollbar relative -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {categoryChips.map((chip) => (
            <Link
              key={chip.href}
              href={chip.href}
              aria-current={chip.active ? "page" : undefined}
              className={cn(
                "shrink-0 rounded-full px-4 py-2 text-sm font-extrabold transition",
                chip.active ? "bg-brand-600 text-white shadow-sm" : "bg-white text-ink ring-1 ring-black/10 hover:bg-brand-50 hover:ring-brand-200",
              )}
            >
              {chip.label}
            </Link>
          ))}
        </div>
      )}

      <div className={cn("mt-6 grid gap-6", hasFilterPanel && "lg:grid-cols-[240px_1fr] lg:gap-8")}>
        {hasFilterPanel && (
        <aside className={cn("lg:block", filtersOpen ? "block" : "hidden")}>
          {/* Fijo al bajar; con muchas marcas, se desplaza por dentro para que se vean todas. */}
          <div className="space-y-6 rounded-card bg-white p-5 shadow-sm ring-1 ring-black/5 lg:sticky lg:top-40 lg:max-h-[calc(100dvh-11rem)] lg:overflow-y-auto lg:overscroll-contain">
            {showSpecies && (
              <FilterGroup title="Mascota">
                <div className="flex flex-wrap gap-2">
                  {(["todos", ...speciesOptions] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setSpecies(option)}
                      aria-pressed={species === option}
                      className={cn(
                        "rounded-full px-3.5 py-1.5 text-sm font-bold transition",
                        species === option ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-800 hover:bg-brand-100",
                      )}
                    >
                      {option === "todos" ? "Todos" : speciesLabels[option]}
                    </button>
                  ))}
                </div>
              </FilterGroup>
            )}

            {/* Cada opción, solo si cambia algo: si hay productos en promoción o sin stock. */}
            {(canFilterPromo || canFilterStock) && (
              <FilterGroup title="Mostrar">
                {canFilterPromo && <Checkbox checked={onlyPromo} onChange={setOnlyPromo} label="Solo promociones" />}
                {canFilterStock && <Checkbox checked={onlyStock} onChange={setOnlyStock} label="Solo con stock" />}
              </FilterGroup>
            )}

            {showBrands && (
              <FilterGroup title="Marca">
                {brandOptions.map((brand) => (
                  <Checkbox
                    key={brand.slug}
                    checked={selectedBrands.includes(brand.slug)}
                    onChange={() => toggleBrand(brand.slug)}
                    label={brand.name}
                    count={brand.count}
                  />
                ))}
              </FilterGroup>
            )}

            {hasFilters && (
              <button type="button" onClick={resetFilters} className="text-sm font-extrabold text-coral-600 hover:underline">
                Limpiar filtros
              </button>
            )}
          </div>
        </aside>
        )}

        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-gray-600">
              <strong className="text-ink">{filtered.length}</strong> {filtered.length === 1 ? "producto" : "productos"}
            </p>
            <div className="flex items-center gap-2">
              {hasFilterPanel && (
                <button
                  type="button"
                  onClick={() => setFiltersOpen((value) => !value)}
                  aria-expanded={filtersOpen}
                  className="flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 text-sm font-bold ring-1 ring-black/10 lg:hidden"
                >
                  <SlidersHorizontal className="size-4" aria-hidden="true" /> Filtros
                </button>
              )}
              <label htmlFor="orden" className="sr-only">
                Ordenar por
              </label>
              <select
                id="orden"
                value={sort}
                onChange={(event) => setSort(event.target.value as SortKey)}
                className="rounded-xl bg-white px-3.5 py-2 text-sm font-bold ring-1 ring-black/10 outline-none focus:ring-2 focus:ring-brand-400"
              >
                {Object.entries(sortLabels)
                  // "Mayor descuento" solo si hay productos en promoción.
                  .filter(([value]) => value !== "descuento" || canFilterPromo || sort === "descuento")
                  .map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          {filtered.length > 0 ? (
            <>
              <ProductGrid products={visible} columns={hasFilterPanel ? 3 : 4} />
              {filtered.length > visible.length && (
                <div className="mt-8 flex flex-col items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShown({ key: listKey, count: visibleCount + PAGE_SIZE })}
                    className="rounded-xl bg-white px-6 py-3 font-extrabold text-brand-700 ring-1 ring-black/10 transition hover:bg-brand-50 hover:ring-brand-200"
                  >
                    Ver más productos
                  </button>
                  <p className="text-sm text-gray-500">
                    Viendo {visible.length} de {filtered.length}
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-card bg-white px-6 py-16 text-center ring-1 ring-black/5">
              <PawPrint className="size-10 text-brand-300" aria-hidden="true" />
              <p className="font-display text-xl font-semibold">
                {products.length === 0 ? emptyText : "No encontramos productos con esos filtros"}
              </p>
              {hasFilters && (
                <button type="button" onClick={resetFilters} className="rounded-xl bg-brand-600 px-5 py-2.5 font-extrabold text-white hover:bg-brand-700">
                  Limpiar filtros
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 font-display text-base font-semibold">{title}</legend>
      <div className="space-y-2">{children}</div>
    </fieldset>
  );
}

function Checkbox({
  checked,
  onChange,
  label,
  count,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  count?: number;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 rounded accent-brand-600"
      />
      <span className="flex-1">{label}</span>
      {count !== undefined && <span className="text-xs text-gray-400">{count}</span>}
    </label>
  );
}
