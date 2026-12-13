"use client";

import { useState } from "react";
import { Check, ShoppingCart } from "lucide-react";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { cart, cartDrawer } from "@/lib/cart";
import { cn } from "@/lib/format";
import { isOutOfStock, maxQuantity } from "@/lib/product";
import type { Product } from "@/lib/types";

export function AddToCart({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (isOutOfStock(product)) {
    return (
      <div className="rounded-2xl bg-gray-100 px-5 py-4 text-center font-extrabold text-gray-500">
        Sin stock por el momento
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <QuantityStepper value={qty} onChange={setQty} max={maxQuantity(product)} />
      <button
        type="button"
        onClick={() => {
          cart.add(product, qty);
          setQty(1);
          setAdded(true);
          window.setTimeout(() => setAdded(false), 1600);
          cartDrawer.open();
        }}
        className={cn(
          "flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl text-base font-extrabold text-white transition active:scale-[0.99]",
          added ? "bg-brand-800" : "bg-brand-600 hover:bg-brand-700",
        )}
      >
        {added ? <Check className="size-5" aria-hidden="true" /> : <ShoppingCart className="size-5" aria-hidden="true" />}
        {added ? "¡Agregado al carrito!" : "Agregar al carrito"}
      </button>
    </div>
  );
}
