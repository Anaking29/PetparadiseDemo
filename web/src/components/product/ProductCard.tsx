"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Clock, Truck } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { useStore } from "@/components/layout/StoreProvider";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { cart, cartDrawer } from "@/lib/cart";
import { shortDate } from "@/lib/dates";
import { cn, formatARS, formatNumber } from "@/lib/format";
import {
  discountPercent,
  getCategoryName,
  installmentValue,
  isOutOfStock,
  maxQuantity,
  pointsFor,
  pricePerKg,
  reachesFreeShipping,
  unitsLeft,
} from "@/lib/product";
import type { Product } from "@/lib/types";
import { productQuestion, whatsappLink } from "@/lib/whatsapp";
import { ProductPhoto } from "./ProductPhoto";

export function ProductCard({ product, eager = false }: { product: Product; eager?: boolean }) {
  const store = useStore();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const { brand } = product;
  const discount = discountPercent(product);
  const perKg = pricePerKg(product);
  const installment = installmentValue(product.price, store.installments);
  const outOfStock = isOutOfStock(product);
  const left = unitsLeft(product);
  const freeShipping = reachesFreeShipping(product.price, store.shipping) && !outOfStock;
  const hasTopLabel = discount > 0 || freeShipping;
  const href = `/producto/${product.slug}`;

  function handleAdd() {
    cart.add(product, qty);
    setQty(1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
    cartDrawer.open();
  }

  return (
    <article className="group @container relative flex h-full flex-col overflow-hidden rounded-card bg-white shadow-sm ring-1 ring-black/5 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-900/10">
      <Link href={href} className="relative block aspect-square overflow-hidden bg-white" tabIndex={-1} aria-hidden="true">
        <ProductPhoto
          src={product.image}
          alt=""
          sizes="(min-width: 1280px) 280px, (min-width: 768px) 30vw, 50vw"
          loading={eager ? "eager" : "lazy"}
          className={cn(
            "transition duration-500 group-hover:scale-105",
            // La ilustrativa llena el cuadro. La del producto va entera, con lugar arriba para los carteles.
            product.illustrativePhoto
              ? "object-cover"
              : cn("object-contain p-3 @min-[15rem]:p-5", hasTopLabel && "pt-10 @min-[15rem]:pt-11"),
            outOfStock && "opacity-50 grayscale",
          )}
        />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          {discount > 0 ? (
            <span className="rounded-full bg-coral-500 px-2.5 py-1 text-xs font-extrabold text-white shadow-sm">-{discount}%</span>
          ) : (
            <span />
          )}
          {freeShipping && (
            <span className="flex items-center gap-1 rounded-full bg-brand-600 px-2.5 py-1 text-[11px] font-extrabold text-white shadow-sm">
              <Truck className="size-3.5" aria-hidden="true" /> Envío gratis
            </span>
          )}
        </div>
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-start">
          {product.illustrativePhoto && (
            <span className="m-2 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-bold text-gray-600 shadow-sm">Foto ilustrativa</span>
          )}
          {outOfStock && (
            <span className="w-full bg-ink/80 py-1.5 text-center text-xs font-extrabold uppercase tracking-wider text-white">Sin stock</span>
          )}
          {left !== null && (
            <span className="w-full bg-mango-300/95 py-1.5 text-center text-xs font-extrabold text-ink">
              {left === 1 ? "¡Última unidad!" : `¡Últimas ${left} unidades!`}
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4 pt-3">
        {brand ? (
          <Link href={`/marcas/${brand.slug}`} className="text-[11px] font-extrabold uppercase tracking-wider text-brand-600 hover:text-brand-800">
            {brand.name}
          </Link>
        ) : (
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-gray-400">
            {getCategoryName(product.category)}
          </span>
        )}
        {/* El nombre va completo: el tamaño está al final, y es lo que distingue a dos productos con la misma foto. */}
        <h3 className="mt-1 min-h-10 text-sm font-bold leading-snug">
          <Link href={href} className="hover:text-brand-700">
            {product.name}
          </Link>
        </h3>

        <div className="mt-2">
          <p className="h-5 text-sm text-gray-400 line-through">{product.listPrice ? formatARS(product.listPrice) : ""}</p>
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
            <span className="font-display text-[1.6rem] font-semibold leading-none text-brand-700">{formatARS(product.price)}</span>
            {store.onlineShop && (
              <span className="whitespace-nowrap rounded-full bg-mango-100 px-2 py-0.5 text-[11px] font-extrabold text-mango-700" title="Puntos que sumás">
                +{formatNumber(pointsFor(product.price, store.points))} pts
              </span>
            )}
          </div>
          <p className="mt-1.5 space-x-1 text-xs leading-relaxed text-gray-500">
            {perKg !== null && <span className="font-semibold">{formatARS(perKg)} el kg</span>}
            {perKg !== null && installment !== null && <span aria-hidden="true">·</span>}
            {installment !== null && store.installments && (
              <span>
                {store.installments.count} cuotas sin interés de {formatARS(installment)}
              </span>
            )}
          </p>
          {product.promo && (
            // En las tarjetas angostas (dos por fila en el celular) dice solo "Hasta el 31/12", para que entre en una línea.
            <p className="mt-1 flex items-center gap-1 text-xs font-extrabold text-coral-600">
              <Clock className="size-3.5 shrink-0" aria-hidden="true" />
              <span>
                <span className="hidden @min-[11rem]:inline">Promo hasta</span>
                <span className="@min-[11rem]:hidden">Hasta</span> el {shortDate(product.promo.until)}
              </span>
            </p>
          )}
        </div>

        {/* Con compras en la página: la cantidad y el botón Comprar (en tarjetas angostas, como en el celular,
            van uno arriba del otro). Sin compras: un botón para consultar por WhatsApp. */}
        {store.onlineShop ? (
          <div className="mt-auto flex flex-col gap-2 pt-4 @min-[15rem]:flex-row @min-[15rem]:items-center">
            {!outOfStock && <QuantityStepper value={qty} onChange={setQty} max={maxQuantity(product)} />}
            <button
              type="button"
              onClick={handleAdd}
              disabled={outOfStock}
              className={cn(
                "flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-extrabold transition @min-[15rem]:flex-1",
                outOfStock
                  ? "cursor-not-allowed bg-gray-100 text-gray-400"
                  : added
                    ? "bg-brand-800 text-white"
                    : "bg-brand-600 text-white hover:bg-brand-700 active:scale-[0.98]",
              )}
            >
              {outOfStock ? (
                <>
                  Sin stock<span className="sr-only">: {product.name}</span>
                </>
              ) : added ? (
                <>
                  <Check className="size-4" aria-hidden="true" /> Agregado
                  <span className="sr-only"> al carrito: {product.name}</span>
                </>
              ) : (
                <>
                  Comprar<span className="sr-only"> {product.name}</span>
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="mt-auto pt-4">
            <a
              href={whatsappLink(store.whatsapp, productQuestion(store.name, product))}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-10 items-center justify-center gap-1.5 rounded-xl border-2 border-whatsapp px-3 text-sm font-extrabold text-ink transition hover:bg-whatsapp/10"
            >
              <WhatsAppIcon className="size-4 text-whatsapp-dark" />
              Consultar<span className="sr-only"> por {product.name} por WhatsApp</span>
            </a>
          </div>
        )}
      </div>
    </article>
  );
}
