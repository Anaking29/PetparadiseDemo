import type { Metadata } from "next";
import { CartView } from "@/components/cart/CartView";
import { Breadcrumbs } from "@/components/ui/Section";

export const metadata: Metadata = { title: "Carrito" };

export default function CarritoPage() {
  return (
    <section className="container-page pt-6">
      <Breadcrumbs items={[{ label: "Carrito" }]} />
      <h1 className="mb-6 mt-4 text-3xl font-semibold sm:text-4xl">Tu carrito</h1>
      <CartView />
    </section>
  );
}
