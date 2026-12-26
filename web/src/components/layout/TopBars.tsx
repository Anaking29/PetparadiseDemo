import Link from "next/link";
import { ArrowRight, MessageCircle, Sparkles, Store, Tag, Truck } from "lucide-react";
import { getPromoProducts, getStore } from "@/lib/catalog";
import { cn } from "@/lib/format";
import { promoSummary } from "@/lib/product";
import { pointsEnabled } from "@/lib/puntos-source";
import { shippingHeadline } from "@/lib/shipping";

export function DemoBar() {
  return (
    <div className="bg-mango-300 px-4 py-1 text-center text-xs font-bold text-ink">
      Versión de prueba · Los precios todavía no están confirmados
    </div>
  );
}

// Con promos vigentes, la primera es un enlace a las promos, y las demás se corren: cada una aparece en una pantalla más
// ancha que sin promos, para que entren en una sola línea.
export async function AnnouncementBar() {
  const [{ shipping }, promos] = await Promise.all([getStore(), getPromoProducts()]);
  const hasPromos = promos.length > 0;
  return (
    <div className="bg-brand-950 text-brand-100">
      <ul className="container-page flex items-center justify-center gap-6 py-2 text-xs font-semibold sm:text-[13px]">
        {hasPromos && (
          <li>
            <Link href="/promociones" className="group flex items-center gap-1.5 font-extrabold text-mango-200 hover:text-white">
              <Tag className="size-4 text-mango-300" aria-hidden="true" />
              Promos: {promoSummary(promos).headline.toLowerCase()}
              <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </li>
        )}
        <li className={cn("items-center gap-1.5", hasPromos ? "hidden sm:flex" : "flex")}>
          <Truck className="size-4 text-mango-300" aria-hidden="true" />
          {shippingHeadline(shipping)}
        </li>
        <li className={cn("hidden items-center gap-1.5", hasPromos ? "md:flex" : "sm:flex")}>
          <Store className="size-4 text-mango-300" aria-hidden="true" />
          Retiro sin cargo en el local
        </li>
        <li className={cn("hidden items-center gap-1.5", hasPromos ? "lg:flex" : "md:flex")}>
          {pointsEnabled() ? (
            <Link href="/puntos" className="flex items-center gap-1.5 hover:text-white">
              <Sparkles className="size-4 text-mango-300" aria-hidden="true" />
              Sumá puntos con tu DNI
            </Link>
          ) : (
            <>
              <MessageCircle className="size-4 text-mango-300" aria-hidden="true" />
              Consultas y pedidos por WhatsApp
            </>
          )}
        </li>
      </ul>
    </div>
  );
}
