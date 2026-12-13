// Carrito guardado en el navegador. Solo se usa desde componentes "use client".
import { useSyncExternalStore } from "react";
import { createLocalStore, createMemoryStore } from "./local-store";
import { getBrand, maxQuantity } from "./product";
import type { Product } from "./types";

export type CartItem = {
  sku: string;
  slug: string;
  name: string;
  brandName?: string;
  price: number;
  image: string;
  maxQty: number;
  qty: number;
};

const cartStore = createLocalStore<CartItem[]>("pp-cart", []);
const drawerStore = createMemoryStore(false);

export function useCartItems() {
  return useSyncExternalStore(cartStore.subscribe, cartStore.read, cartStore.getServerSnapshot);
}

export function useCartDrawerOpen() {
  return useSyncExternalStore(drawerStore.subscribe, drawerStore.get, drawerStore.getServerSnapshot);
}

export const cartDrawer = {
  open: () => drawerStore.set(true),
  close: () => drawerStore.set(false),
};

export const cart = {
  add(product: Product, qty = 1) {
    const items = cartStore.read();
    const existing = items.find((item) => item.sku === product.sku);
    if (existing) {
      cartStore.write(
        items.map((item) =>
          item.sku === product.sku ? { ...item, qty: Math.min(item.qty + qty, item.maxQty) } : item,
        ),
      );
    } else {
      cartStore.write([
        ...items,
        {
          sku: product.sku,
          slug: product.slug,
          name: product.name,
          brandName: getBrand(product.brand)?.name,
          price: product.price,
          image: product.image,
          maxQty: maxQuantity(product),
          qty: Math.min(qty, maxQuantity(product)),
        },
      ]);
    }
  },
  setQty(sku: string, qty: number) {
    cartStore.write(
      cartStore
        .read()
        .map((item) => (item.sku === sku ? { ...item, qty: Math.max(1, Math.min(qty, item.maxQty)) } : item)),
    );
  },
  remove(sku: string) {
    cartStore.write(cartStore.read().filter((item) => item.sku !== sku));
  },
  clear() {
    cartStore.write([]);
  },
};

/** Los puntos de la compra se calculan aparte, con pointsFor(subtotal, store.points). */
export function cartSummary(items: CartItem[]) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const count = items.reduce((sum, item) => sum + item.qty, 0);
  return { subtotal, count };
}
