"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Gift, LogOut, Sparkles, Ticket, Truck } from "lucide-react";
import { useStore } from "@/components/layout/StoreProvider";
import { photos } from "@/data/images";
import { demoAuth, useDemoUser } from "@/lib/demo-auth";
import { cn, formatNumber } from "@/lib/format";
import { useHydrated } from "@/lib/local-store";

const dateFormat = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const formatDate = (iso: string) => dateFormat.format(new Date(`${iso}T12:00:00Z`));

export function AccountView() {
  const hydrated = useHydrated();
  const user = useDemoUser();
  if (!hydrated) {
    return <div className="h-[32rem] animate-pulse rounded-[2rem] bg-white ring-1 ring-black/5" aria-hidden="true" />;
  }
  return user ? <Dashboard /> : <LoginForm />;
}

function LoginForm() {
  const store = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  return (
    <div className="grid overflow-hidden rounded-[2rem] bg-white shadow-sm ring-1 ring-black/5 md:grid-cols-2">
      <form
        className="p-8 sm:p-12"
        onSubmit={(event) => {
          event.preventDefault();
          if (name.trim() && email.trim()) demoAuth.login(name, email, store.points.welcomeBonus);
        }}
      >
        <h2 className="text-3xl font-semibold">Ingresá a tu cuenta</h2>
        <p className="mt-2 text-gray-600">Sumá puntos con cada compra y canjealos por premios.</p>

        <label htmlFor="name" className="mt-8 block text-sm font-extrabold">
          Nombre
        </label>
        <input
          id="name"
          required
          autoComplete="given-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="mt-1.5 w-full rounded-xl bg-cream px-4 py-3 ring-1 ring-black/10 outline-none focus:ring-2 focus:ring-brand-400"
        />
        <label htmlFor="email" className="mt-4 block text-sm font-extrabold">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-1.5 w-full rounded-xl bg-cream px-4 py-3 ring-1 ring-black/10 outline-none focus:ring-2 focus:ring-brand-400"
        />
        <button type="submit" className="mt-6 w-full rounded-2xl bg-brand-600 py-3.5 font-extrabold text-white transition hover:bg-brand-700">
          Entrar
        </button>
        <p className="mt-4 rounded-xl bg-mango-100 px-4 py-3 text-xs font-semibold text-mango-700">
          Versión de prueba: no se pide contraseña y los datos quedan solo en este navegador. En la versión final vas a
          poder entrar con tu email y contraseña o con Google.
        </p>
      </form>

      <div className="relative hidden min-h-96 md:block">
        <Image src={photos.accountCat} alt="Gato atigrado mirando a cámara sobre un fondo amarillo" fill sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-linear-to-t from-brand-950/85 to-transparent" />
        <ul className="absolute inset-x-0 bottom-0 space-y-3 p-8 text-white">
          {[
            {
              icon: Gift,
              text:
                store.points.welcomeBonus > 0
                  ? `${formatNumber(store.points.welcomeBonus)} puntos de regalo al crear tu cuenta`
                  : "Crear tu cuenta es gratis",
            },
            { icon: Sparkles, text: "Sumá puntos online y en el local" },
            { icon: Truck, text: "Canjealos por envíos gratis, snacks y descuentos" },
          ].map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 font-bold">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-mango-400 text-ink">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Dashboard() {
  const user = useDemoUser();
  if (!user) return null;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_1.4fr]">
      <div className="space-y-6">
        <div className="rounded-[2rem] bg-brand-700 p-8 text-white">
          <p className="text-brand-100">¡Hola, {user.name}!</p>
          <p className="text-sm text-brand-100/80">{user.email}</p>
          <p className="mt-6 text-sm font-bold uppercase tracking-wider text-brand-100">Tus puntos</p>
          <p className="font-display text-6xl font-semibold text-mango-300">{formatNumber(user.points)}</p>
          <Link href="/puntos" className="mt-6 inline-block rounded-2xl bg-mango-400 px-5 py-3 font-extrabold text-ink hover:bg-mango-300">
            Canjear puntos
          </Link>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <Ticket className="size-5 text-brand-600" aria-hidden="true" /> Mis cupones
          </h2>
          {user.coupons.length === 0 ? (
            <p className="mt-3 text-sm text-gray-600">
              Todavía no canjeaste premios.{" "}
              <Link href="/puntos" className="font-bold text-brand-700 underline">
                Mirá la tienda de puntos
              </Link>
            </p>
          ) : (
            <ul className="mt-4 space-y-2">
              {user.coupons.map((coupon) => (
                <li key={coupon.code} className="flex items-center justify-between gap-3 rounded-2xl bg-brand-50 px-4 py-3">
                  <span>
                    <span className="block font-bold">{coupon.name}</span>
                    <span className="text-xs text-gray-500">{formatDate(coupon.date)}</span>
                  </span>
                  <span className="font-display text-lg font-bold tracking-wider text-brand-700">{coupon.code}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="button"
          onClick={demoAuth.logout}
          className="flex items-center gap-2 rounded-xl px-4 py-2 font-bold text-gray-500 hover:bg-black/5 hover:text-coral-600"
        >
          <LogOut className="size-4" aria-hidden="true" /> Cerrar sesión
        </button>
      </div>

      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5">
        <h2 className="text-xl font-semibold">Historial de puntos</h2>
        <ul className="mt-4 divide-y divide-black/5">
          {user.history.map((entry) => (
            <li key={entry.id} className="flex items-center justify-between gap-4 py-3">
              <span>
                <span className="block font-semibold">{entry.label}</span>
                <span className="text-xs text-gray-500">{formatDate(entry.date)}</span>
              </span>
              <span className={cn("shrink-0 font-display text-lg font-bold", entry.points > 0 ? "text-brand-700" : "text-coral-600")}>
                {entry.points > 0 ? "+" : ""}
                {formatNumber(entry.points)}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 rounded-xl bg-cream px-4 py-3 text-xs text-gray-500">
          Movimientos de ejemplo. En la versión final, acá aparecen tus compras reales del local y de la web.
        </p>
      </div>
    </div>
  );
}
