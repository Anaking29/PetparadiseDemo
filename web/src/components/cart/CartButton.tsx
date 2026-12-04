"use client";

import { ShoppingCart } from "lucide-react";
import { cartDrawer, cartSummary, useCartItems } from "@/lib/cart";

export function CartButton() {
  const { count } = cartSummary(useCartItems());
  return (
    <button
      type="button"
      onClick={cartDrawer.open}
      className="relative rounded-full p-2 transition hover:bg-white/10"
      aria-label={`Abrir carrito (${count} ${count === 1 ? "producto" : "productos"})`}
    >
      <ShoppingCart className="size-6" aria-hidden="true" />
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-mango-400 px-1 text-[11px] font-extrabold leading-5 text-ink">
          {count}
        </span>
      )}
    </button>
  );
}
