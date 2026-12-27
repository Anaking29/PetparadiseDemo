import type { Metadata } from "next";
import { CartView } from "@/components/cart/CartView";
import { ShopComingSoon } from "@/components/layout/ShopComingSoon";
import { Breadcrumbs } from "@/components/ui/Section";
import { getStore } from "@/lib/catalog";

export const metadata: Metadata = { title: "Carrito", robots: { index: false } };

export default async function CarritoPage() {
  const store = await getStore();
  return (
    <section className="container-page pt-6">
      <Breadcrumbs items={[{ label: "Carrito" }]} />
      {store.onlineShop ? (
        <>
          <h1 className="mb-6 mt-4 text-3xl font-semibold sm:text-4xl">Tu carrito</h1>
          <CartView />
        </>
      ) : (
        <ShopComingSoon title="Próximamente vas a poder comprar online" />
      )}
    </section>
  );
}
