"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, CreditCard, ShoppingBag, Sparkles, Store, Trash, Truck } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { useStore } from "@/components/layout/StoreProvider";
import { ProductPhoto } from "@/components/product/ProductPhoto";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { cart, cartSummary, useCartItems, type CartItem } from "@/lib/cart";
import { useDemoUser } from "@/lib/demo-auth";
import { cn, formatARS, formatPoints } from "@/lib/format";
import { useHydrated } from "@/lib/local-store";
import { pointsFor } from "@/lib/product";
import { shippingCost } from "@/lib/shipping";
import { whatsappLink } from "@/lib/whatsapp";
import { FreeShippingProgress } from "./CartDrawer";

type Delivery = "envio" | "retiro";
type Buyer = { name: string; phone: string; address: string; notes: string };
type BuyerProblems = Partial<Record<keyof Buyer, string>>;

const emptyBuyer: Buyer = { name: "", phone: "", address: "", notes: "" };

/** Lo que falta en los datos del cliente. Sin esto, el local no sabe a quién llamar ni dónde entregar. */
function buyerProblems(buyer: Buyer, delivery: Delivery): BuyerProblems {
  const problems: BuyerProblems = {};
  if (buyer.name.trim().length < 3) problems.name = "Poné tu nombre y apellido.";
  const digits = buyer.phone.replace(/\D/g, "").length;
  if (digits < 8 || digits > 15) problems.phone = "Poné tu celular con código de área. Por ejemplo: 11 2345-6789.";
  if (delivery === "envio" && (buyer.address.trim().length < 6 || !/\d/.test(buyer.address))) {
    problems.address = "Poné la calle con el número, y el barrio o la localidad.";
  }
  return problems;
}

function orderMessage(storeName: string, items: CartItem[], subtotal: number, delivery: Delivery, buyer: Buyer) {
  const lines = items.map((item) => `• ${item.qty} x ${item.name} (${item.sku}): ${formatARS(item.price * item.qty)}`);
  return [
    `¡Hola ${storeName}! Quiero hacer este pedido:`,
    ...lines,
    `Total: ${formatARS(subtotal)}`,
    "",
    `Entrega: ${delivery === "envio" ? "Envío a domicilio" : "Retiro en el local"}`,
    delivery === "envio" ? `Dirección: ${buyer.address.trim()}` : null,
    buyer.notes.trim() ? `Aclaraciones: ${buyer.notes.trim()}` : null,
    `Nombre: ${buyer.name.trim()}`,
    `Celular: ${buyer.phone.trim()}`,
  ]
    .filter((line) => line !== null)
    .join("\n");
}

export function CartView() {
  const store = useStore();
  const hydrated = useHydrated();
  const items = useCartItems();
  const user = useDemoUser();
  const [delivery, setDelivery] = useState<Delivery>("envio");
  const [buyer, setBuyer] = useState<Buyer>(emptyBuyer);
  // Los avisos de datos faltantes aparecen recién cuando intentan mandar el pedido.
  const [showProblems, setShowProblems] = useState(false);
  const { subtotal, count } = cartSummary(items);
  const points = pointsFor(subtotal, store.points);

  if (!hydrated) {
    return <div className="h-96 animate-pulse rounded-3xl bg-white ring-1 ring-black/5" aria-hidden="true" />;
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl bg-white px-6 py-20 text-center ring-1 ring-black/5">
        <span className="grid size-20 place-items-center rounded-full bg-brand-50 text-brand-600">
          <ShoppingBag className="size-9" aria-hidden="true" />
        </span>
        <h2 className="text-2xl font-semibold">Tu carrito está vacío</h2>
        <p className="text-gray-600">Mirá las promos de la semana o buscá lo que necesita tu mascota.</p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <Link href="/promociones" className="rounded-xl bg-brand-600 px-5 py-3 font-extrabold text-white hover:bg-brand-700">
            Ver promociones
          </Link>
          <Link href="/" className="rounded-xl bg-brand-50 px-5 py-3 font-extrabold text-brand-800 hover:bg-brand-100">
            Ir al inicio
          </Link>
        </div>
      </div>
    );
  }

  const homeDelivery = shippingCost(subtotal, store.shipping);
  const deliveryCost = delivery === "retiro" ? "Gratis" : homeDelivery;
  // Con la cuenta abierta, si dejan el nombre vacío se usa el de la cuenta.
  const filled: Buyer = { ...buyer, name: buyer.name.trim() || user?.name || "" };
  const problems = buyerProblems(filled, delivery);
  const shownProblems = showProblems ? problems : {};
  const edit = (field: keyof Buyer) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setBuyer((current) => ({ ...current, [field]: value }));
  };

  function sendOrder(event: React.MouseEvent<HTMLAnchorElement>) {
    const missing = (["name", "phone", "address"] as const).find((field) => problems[field]);
    if (!missing) return; // Todo completo: el enlace abre WhatsApp con el pedido.
    event.preventDefault();
    setShowProblems(true);
    document.getElementById(`buyer-${missing}`)?.focus();
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
      <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5">
        <FreeShippingProgress subtotal={subtotal} />
        <ul className="divide-y divide-black/5">
          {items.map((item) => (
            <li key={item.sku} className="flex gap-4 p-5">
              <Link href={`/producto/${item.slug}`} className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-white ring-1 ring-black/5">
                <ProductPhoto src={item.image} alt={item.name} sizes="96px" className="object-contain p-2" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-6">
                <div className="min-w-0 flex-1">
                  {item.brandName && (
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-brand-600">{item.brandName}</span>
                  )}
                  <Link href={`/producto/${item.slug}`} className="block font-bold leading-snug hover:text-brand-700">
                    {item.name}
                  </Link>
                  <span className="text-sm text-gray-500">{formatARS(item.price)} c/u</span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-4 sm:mt-0">
                  <QuantityStepper size="sm" value={item.qty} max={item.maxQty} onChange={(qty) => cart.setQty(item.sku, qty)} />
                  <span className="w-28 text-right font-display text-xl font-semibold text-brand-700">{formatARS(item.price * item.qty)}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => cart.remove(item.sku)}
                className="self-start rounded-full p-2 text-gray-400 hover:bg-coral-100 hover:text-coral-600"
                aria-label={`Quitar ${item.name}`}
              >
                <Trash className="size-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between border-t border-black/5 p-5 text-sm font-bold">
          <Link href="/" className="flex items-center gap-1.5 text-brand-700 hover:underline">
            <ArrowLeft className="size-4" aria-hidden="true" /> Seguir comprando
          </Link>
          <button type="button" onClick={cart.clear} className="text-gray-500 hover:text-coral-600">
            Vaciar carrito
          </button>
        </div>
      </div>

      <aside className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 lg:sticky lg:top-40">
        <h2 className="text-2xl font-semibold">Resumen</h2>

        <fieldset className="mt-5">
          <legend className="mb-2 text-sm font-extrabold">¿Cómo lo querés recibir?</legend>
          <div className="grid gap-2">
            <DeliveryOption
              checked={delivery === "envio"}
              onSelect={() => setDelivery("envio")}
              icon={<Truck className="size-5" aria-hidden="true" />}
              title="Envío a domicilio"
              detail={homeDelivery}
            />
            <DeliveryOption
              checked={delivery === "retiro"}
              onSelect={() => setDelivery("retiro")}
              icon={<Store className="size-5" aria-hidden="true" />}
              title="Retiro en el local"
              detail="Gratis"
            />
          </div>
        </fieldset>

        <dl className="mt-5 space-y-2 border-t border-black/5 pt-5 text-sm">
          <div className="flex justify-between">
            <dt className="text-gray-600">Productos ({count})</dt>
            <dd className="font-bold">{formatARS(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-600">Envío</dt>
            <dd className={cn("font-bold", deliveryCost.startsWith("Gratis") && "text-brand-700")}>{deliveryCost}</dd>
          </div>
          <div className="flex items-end justify-between border-t border-black/5 pt-3">
            <dt className="font-extrabold">Total</dt>
            <dd className="font-display text-3xl font-semibold">{formatARS(subtotal)}</dd>
          </div>
        </dl>

        <p className="mt-4 flex items-start gap-2 rounded-xl bg-mango-100 px-3 py-2.5 text-sm font-bold text-mango-700">
          <Sparkles className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {user ? (
            <span>Vas a sumar {formatPoints(points)} en tu cuenta.</span>
          ) : (
            <span>
              <Link href="/cuenta" className="underline">
                Ingresá a tu cuenta
              </Link>{" "}
              para sumar {formatPoints(points)} con esta compra.
            </span>
          )}
        </p>

        <fieldset className="mt-5 space-y-3">
          <legend className="mb-2 text-sm font-extrabold">Tus datos para el pedido</legend>
          <BuyerInput
            id="buyer-name"
            label="Nombre y apellido"
            value={buyer.name}
            onChange={edit("name")}
            placeholder={user?.name ?? "Por ejemplo: Ana López"}
            autoComplete="name"
            problem={shownProblems.name}
          />
          <BuyerInput
            id="buyer-phone"
            label="Celular"
            type="tel"
            inputMode="tel"
            value={buyer.phone}
            onChange={edit("phone")}
            placeholder="11 2345-6789"
            autoComplete="tel"
            problem={shownProblems.phone}
          />
          {delivery === "envio" && (
            <BuyerInput
              id="buyer-address"
              label="Dirección de entrega"
              value={buyer.address}
              onChange={edit("address")}
              placeholder="Calle y número, piso y depto, barrio"
              autoComplete="street-address"
              problem={shownProblems.address}
            />
          )}
          <BuyerInput
            id="buyer-notes"
            label="Aclaraciones (opcional)"
            value={buyer.notes}
            onChange={edit("notes")}
            placeholder={delivery === "envio" ? "Entre calles, timbre, horario en que estás" : "A qué hora pasás a buscarlo"}
          />
        </fieldset>

        <button
          type="button"
          disabled
          className="mt-5 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-2xl bg-gray-100 py-3.5 font-extrabold text-gray-400"
          title="Se activa cuando conectemos la cuenta de Mercado Pago del local"
        >
          <CreditCard className="size-5" aria-hidden="true" /> Pagar con Mercado Pago
          <span className="rounded-full bg-gray-200 px-2 py-0.5 text-[11px]">Próximamente</span>
        </button>
        <a
          href={whatsappLink(store.whatsapp, orderMessage(store.name, items, subtotal, delivery, filled))}
          onClick={sendOrder}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex items-center justify-center gap-2 rounded-2xl bg-whatsapp py-3.5 font-extrabold text-ink transition hover:bg-whatsapp-dark"
        >
          <WhatsAppIcon className="size-5" /> Enviar pedido por WhatsApp
        </a>
        <p className="mt-3 text-center text-xs text-gray-500">
          Te respondemos para confirmar el stock, el envío y la forma de pago. Tus datos se usan solo para este pedido.
        </p>
      </aside>
    </div>
  );
}

function BuyerInput({
  id,
  label,
  problem,
  ...input
}: { id: string; label: string; problem?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-bold">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={problem ? true : undefined}
        aria-describedby={problem ? `${id}-problem` : undefined}
        className={cn(
          // scroll-mt: que el encabezado fijo no tape el campo cuando se le pasa el foco por un dato faltante.
          "mt-1 w-full scroll-mt-48 rounded-xl bg-cream px-4 py-3 ring-1 ring-black/10 outline-none focus:ring-2 focus:ring-brand-400",
          problem && "ring-2 ring-coral-500",
        )}
        {...input}
      />
      {problem && (
        <p id={`${id}-problem`} className="mt-1 text-xs font-bold text-coral-600">
          {problem}
        </p>
      )}
    </div>
  );
}

function DeliveryOption({
  checked,
  onSelect,
  icon,
  title,
  detail,
}: {
  checked: boolean;
  onSelect: () => void;
  icon: React.ReactNode;
  title: string;
  detail: string;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 ring-1 transition",
        checked ? "bg-brand-50 ring-2 ring-brand-500" : "ring-black/10 hover:bg-cream",
      )}
    >
      <input type="radio" name="delivery" checked={checked} onChange={onSelect} className="sr-only" />
      <span className={cn("text-brand-600", !checked && "text-gray-400")}>{icon}</span>
      <span className="flex-1 font-bold">{title}</span>
      <span className="text-sm font-extrabold text-brand-700">{detail}</span>
    </label>
  );
}
