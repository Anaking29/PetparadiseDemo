"use client";

import Link from "next/link";
import { useState } from "react";
import { Bone, Check, Gift, Package, Percent, Sparkles, Ticket, Truck, X } from "lucide-react";
import { useStore } from "@/components/layout/StoreProvider";
import { demoAuth, useDemoUser, type Coupon } from "@/lib/demo-auth";
import { cn, formatNumber, formatPoints } from "@/lib/format";
import type { Reward } from "@/lib/types";

const rewardIcons = { bone: Bone, truck: Truck, ticket: Ticket, gift: Gift, percent: Percent, package: Package };

export function PointsBalance() {
  const store = useStore();
  const user = useDemoUser();
  if (!user) {
    return (
      <div className="rounded-3xl bg-white/10 p-6 ring-1 ring-white/20 backdrop-blur">
        <p className="text-sm font-bold text-brand-100">¿Todavía no tenés cuenta?</p>
        <p className="mt-1 font-display text-2xl font-semibold">
          {store.points.welcomeBonus > 0
            ? `Creala y llevate ${formatNumber(store.points.welcomeBonus)} puntos de regalo`
            : "Creala y empezá a sumar puntos"}
        </p>
        <Link href="/cuenta" className="mt-4 inline-block rounded-2xl bg-mango-400 px-5 py-3 font-extrabold text-ink hover:bg-mango-300">
          Crear mi cuenta
        </Link>
      </div>
    );
  }
  return (
    <div className="rounded-3xl bg-white/10 p-6 ring-1 ring-white/20 backdrop-blur">
      <p className="text-sm font-bold text-brand-100">Hola, {user.name.split(" ")[0]}. Tenés</p>
      <p className="mt-1 flex items-baseline gap-2 font-display text-5xl font-semibold text-mango-300">
        {formatNumber(user.points)} <span className="text-xl text-white">{user.points === 1 ? "punto" : "puntos"}</span>
      </p>
      <Link href="/cuenta" className="mt-3 inline-block text-sm font-extrabold text-white underline-offset-4 hover:underline">
        Ver mi historial →
      </Link>
    </div>
  );
}

export function RewardsGrid({ rewards }: { rewards: Reward[] }) {
  const user = useDemoUser();
  const [confirming, setConfirming] = useState<string | null>(null);
  const [coupon, setCoupon] = useState<Coupon | null>(null);

  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rewards.map((reward) => {
          const Icon = rewardIcons[reward.icon];
          const missing = user ? Math.max(reward.points - user.points, 0) : reward.points;
          const progress = user ? Math.min(user.points / reward.points, 1) * 100 : 0;
          const canRedeem = Boolean(user) && missing === 0;
          return (
            <li key={reward.id} className="flex flex-col rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5">
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-14 place-items-center rounded-2xl bg-mango-100 text-mango-700">
                  <Icon className="size-7" aria-hidden="true" />
                </span>
                <span className="flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-sm font-extrabold text-brand-700">
                  <Sparkles className="size-3.5" aria-hidden="true" /> {formatNumber(reward.points)} pts
                </span>
              </div>
              <h3 className="mt-4 text-xl font-semibold">{reward.name}</h3>
              <p className="mt-1 flex-1 text-sm text-gray-600">{reward.description}</p>

              {user && !canRedeem && (
                <div className="mt-4">
                  <div className="h-2 overflow-hidden rounded-full bg-brand-50">
                    <div className="h-full rounded-full bg-brand-400" style={{ width: `${progress}%` }} />
                  </div>
                  <p className="mt-1.5 text-xs font-bold text-gray-500">Te faltan {formatPoints(missing)}</p>
                </div>
              )}

              <div className="mt-5">
                {!user ? (
                  <Link href="/cuenta" className="block rounded-xl bg-brand-50 py-3 text-center font-extrabold text-brand-800 hover:bg-brand-100">
                    Ingresá para canjear
                  </Link>
                ) : confirming === reward.id ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const result = demoAuth.redeem(reward);
                        setConfirming(null);
                        if (result) setCoupon(result);
                      }}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-600 py-3 font-extrabold text-white hover:bg-brand-700"
                    >
                      <Check className="size-4" aria-hidden="true" /> Confirmar
                    </button>
                    <button type="button" onClick={() => setConfirming(null)} className="rounded-xl bg-gray-100 px-4 font-bold text-gray-600 hover:bg-gray-200">
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!canRedeem}
                    onClick={() => setConfirming(reward.id)}
                    className={cn(
                      "w-full rounded-xl py-3 font-extrabold transition",
                      canRedeem ? "bg-brand-600 text-white hover:bg-brand-700" : "cursor-not-allowed bg-gray-100 text-gray-400",
                    )}
                  >
                    {canRedeem ? "Canjear" : "Seguí sumando"}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {coupon && (
        <div
          className="fixed inset-0 z-[80] grid place-items-center bg-brand-950/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Canje realizado"
          onKeyDown={(event) => {
            if (event.key === "Escape") setCoupon(null);
          }}
        >
          <div className="relative w-full max-w-sm rounded-3xl bg-white p-8 text-center shadow-2xl">
            <button type="button" onClick={() => setCoupon(null)} className="absolute right-4 top-4 rounded-full p-2 hover:bg-black/5" aria-label="Cerrar">
              <X className="size-5" aria-hidden="true" />
            </button>
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-mango-100 text-mango-700">
              <Gift className="size-8" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-2xl font-semibold">¡Canje realizado!</h3>
            <p className="mt-1 text-gray-600">{coupon.name}</p>
            <p className="mt-5 rounded-2xl border-2 border-dashed border-brand-300 bg-brand-50 py-4 font-display text-3xl font-bold tracking-widest text-brand-700">
              {coupon.code}
            </p>
            <p className="mt-4 text-sm text-gray-600">Mostrá este código en el local o mandalo por WhatsApp con tu próximo pedido.</p>
            <button
              type="button"
              autoFocus
              onClick={() => setCoupon(null)}
              className="mt-6 w-full rounded-xl bg-brand-600 py-3 font-extrabold text-white hover:bg-brand-700"
            >
              Listo
            </button>
          </div>
        </div>
      )}
    </>
  );
}
