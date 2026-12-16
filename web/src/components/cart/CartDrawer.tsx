"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ShoppingBag, Sparkles, Trash, Truck, X } from "lucide-react";
import { useStore } from "@/components/layout/StoreProvider";
import { ProductPhoto } from "@/components/product/ProductPhoto";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { cart, cartDrawer, cartSummary, useCartDrawerOpen, useCartItems } from "@/lib/cart";
import { cn, formatARS, formatPoints } from "@/lib/format";
import { pointsFor } from "@/lib/product";

export function CartDrawer() {
  const store = useStore();
  const open = useCartDrawerOpen();
  const items = useCartItems();
  const { subtotal, count } = cartSummary(items);
  const points = pointsFor(subtotal, store.points);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") cartDrawer.close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      previousFocus?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <div className={cn("fixed inset-0 z-[60]", open ? "visible" : "invisible")} role="dialog" aria-modal="true" aria-label="Carrito">
      <div
        className={cn("absolute inset-0 bg-brand-950/50 transition-opacity duration-300", open ? "opacity-100" : "opacity-0")}
        onClick={cartDrawer.close}
      />
      <aside
        className={cn(
          "absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-cream shadow-2xl transition-transform duration-300",
          open ? "translate-x-0" : "translate-x-full",
        )}
      >
        <header className="flex items-center justify-between border-b border-black/5 bg-white px-5 py-4">
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <ShoppingBag className="size-5 text-brand-600" aria-hidden="true" />
            Tu carrito {count > 0 && <span className="text-base text-gray-500">({count})</span>}
          </h2>
          <button ref={closeButton} type="button" onClick={cartDrawer.close} className="rounded-full p-2 hover:bg-black/5" aria-label="Cerrar carrito">
            <X className="size-5" aria-hidden="true" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <span className="grid size-20 place-items-center rounded-full bg-brand-50 text-brand-600">
              <ShoppingBag className="size-9" aria-hidden="true" />
            </span>
            <p className="font-display text-xl font-semibold">Tu carrito está vacío</p>
            <p className="text-sm text-gray-500">Sumá alimentos, snacks o accesorios para tu mascota.</p>
            <Link
              href="/promociones"
              onClick={cartDrawer.close}
              className="mt-2 rounded-xl bg-brand-600 px-5 py-3 font-extrabold text-white hover:bg-brand-700"
            >
              Ver promociones
            </Link>
          </div>
        ) : (
          <>
            <FreeShippingProgress subtotal={subtotal} />
            <ul className="flex-1 divide-y divide-black/5 overflow-y-auto px-5">
              {items.map((item) => (
                <li key={item.sku} className="flex gap-4 py-4">
                  <Link
                    href={`/producto/${item.slug}`}
                    onClick={cartDrawer.close}
                    className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-white ring-1 ring-black/5"
                  >
                    <ProductPhoto src={item.image} alt={item.name} sizes="80px" className="object-contain p-1.5" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    {item.brandName && (
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-brand-600">{item.brandName}</span>
                    )}
                    <Link
                      href={`/producto/${item.slug}`}
                      onClick={cartDrawer.close}
                      className="line-clamp-2 text-sm font-bold leading-snug hover:text-brand-700"
                    >
                      {item.name}
                    </Link>
                    <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                      <QuantityStepper size="sm" value={item.qty} max={item.maxQty} onChange={(qty) => cart.setQty(item.sku, qty)} />
                      <span className="font-display text-lg font-semibold text-brand-700">{formatARS(item.price * item.qty)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => cart.remove(item.sku)}
                    className="self-start rounded-full p-1.5 text-gray-400 hover:bg-coral-100 hover:text-coral-600"
                    aria-label={`Quitar ${item.name}`}
                  >
                    <Trash className="size-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            <footer className="space-y-3 border-t border-black/5 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="font-bold">Subtotal</span>
                <span className="font-display text-2xl font-semibold">{formatARS(subtotal)}</span>
              </div>
              <p className="flex items-center gap-2 rounded-xl bg-mango-100 px-3 py-2 text-sm font-bold text-mango-700">
                <Sparkles className="size-4" aria-hidden="true" />
                Con esta compra sumás {formatPoints(points)}
              </p>
              <Link
                href="/carrito"
                onClick={cartDrawer.close}
                className="block rounded-xl bg-brand-600 py-3.5 text-center font-extrabold text-white transition hover:bg-brand-700"
              >
                Finalizar compra
              </Link>
              <button type="button" onClick={cartDrawer.close} className="block w-full py-1 text-center text-sm font-bold text-brand-700 hover:underline">
                Seguir comprando
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}

export function FreeShippingProgress({ subtotal }: { subtotal: number }) {
  const goal = useStore().shipping.freeFrom;
  if (!goal) return null; // No hay envío gratis, o es gratis siempre.
  const missing = Math.max(goal - subtotal, 0);
  const progress = Math.min(subtotal / goal, 1) * 100;
  return (
    <div className="border-b border-black/5 bg-white px-5 py-3">
      <p className="flex items-center gap-2 text-sm font-bold">
        <Truck className="size-4 text-brand-600" aria-hidden="true" />
        {missing > 0 ? (
          <span>
            Te faltan <span className="text-brand-700">{formatARS(missing)}</span> para el envío gratis
          </span>
        ) : (
          <span className="text-brand-700">¡Tenés envío gratis!</span>
        )}
      </p>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-brand-50">
        <div className="h-full rounded-full bg-brand-500 transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
