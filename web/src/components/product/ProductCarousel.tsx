"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

export function ProductCarousel({ products, label }: { products: Product[]; label: string }) {
  const scroller = useRef<HTMLDivElement>(null);

  function scroll(direction: 1 | -1) {
    const element = scroller.current;
    if (!element) return;
    element.scrollBy({ left: direction * element.clientWidth * 0.85, behavior: "smooth" });
  }

  return (
    <div className="relative" role="region" aria-label={label}>
      <div
        ref={scroller}
        className="no-scrollbar relative -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-6 pt-1 sm:gap-5"
      >
        {products.map((product) => (
          <div key={product.sku} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[23.5%]">
            <ProductCard product={product} />
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => scroll(-1)}
        className="absolute -left-4 top-[38%] hidden size-11 place-items-center rounded-full bg-white text-brand-700 shadow-lg ring-1 ring-black/5 transition hover:bg-brand-50 md:grid"
        aria-label="Ver anteriores"
      >
        <ChevronLeft className="size-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => scroll(1)}
        className="absolute -right-4 top-[38%] hidden size-11 place-items-center rounded-full bg-white text-brand-700 shadow-lg ring-1 ring-black/5 transition hover:bg-brand-50 md:grid"
        aria-label="Ver siguientes"
      >
        <ChevronRight className="size-5" aria-hidden="true" />
      </button>
    </div>
  );
}
