import type { Metadata } from "next";
import Image from "next/image";
import { Gift, ShoppingBag, Sparkles, UserRound } from "lucide-react";
import { ShopComingSoon } from "@/components/layout/ShopComingSoon";
import { PointsBalance, RewardsGrid } from "@/components/points/Rewards";
import { Breadcrumbs, SectionHeading } from "@/components/ui/Section";
import { photos } from "@/data/images";
import { getRewards, getStore } from "@/lib/catalog";
import { formatARS, formatNumber, formatPoints } from "@/lib/format";
import { pointsFor } from "@/lib/product";
import type { StoreSettings } from "@/lib/types";

export const metadata: Metadata = {
  title: "Tienda de puntos",
  description: "Sumá puntos con cada compra y canjealos por snacks, juguetes y descuentos.",
};

function stepsFor({ points }: StoreSettings) {
  return [
    {
      icon: UserRound,
      title: "Creá tu cuenta",
      text:
        points.welcomeBonus > 0
          ? `Es gratis y te regalamos ${formatNumber(points.welcomeBonus)} puntos para empezar.`
          : "Es gratis y la creás en un minuto.",
    },
    { icon: ShoppingBag, title: "Comprá y sumá", text: `Sumás 1 punto cada ${formatARS(points.pesosPerPoint)}, online o en el local.` },
    { icon: Gift, title: "Canjeá premios", text: "Elegí tu premio y usá el código en tu próxima compra." },
  ];
}

function faqsFor({ points }: StoreSettings) {
  return [
    {
      q: "¿Cuánto vale cada punto?",
      a: `Sumás 1 punto por cada ${formatARS(points.pesosPerPoint)} de compra. Por ejemplo, una bolsa de ${formatARS(38900)} te da ${formatPoints(pointsFor(38900, points))}.`,
    },
    {
      q: "¿Las compras en el local también suman?",
      a: "Sí. Al pagar en el local, decinos tu email o DNI y los puntos se cargan en tu cuenta.",
    },
    {
      q: "¿Los puntos vencen?",
      a: "Los puntos duran 12 meses desde que los sumás.",
    },
    {
      q: "¿Cómo uso un premio?",
      a: "Al canjear te damos un código. Mostralo en el local o mandalo por WhatsApp cuando hagas tu pedido.",
    },
  ];
}

export default async function PuntosPage() {
  const [store, rewards] = await Promise.all([getStore(), getRewards()]);
  // Los puntos se suman comprando en la página: sin compras, la tienda de puntos no se muestra.
  if (!store.onlineShop) {
    return (
      <section className="container-page pt-6">
        <Breadcrumbs items={[{ label: "Tienda de puntos" }]} />
        <ShopComingSoon title="Próximamente: tienda de puntos" />
      </section>
    );
  }
  return (
    <>
      <section className="container-page pt-6">
        <Breadcrumbs items={[{ label: "Tienda de puntos" }]} />
        <div className="relative mt-4 overflow-hidden rounded-[2rem] bg-brand-700 text-white">
          <Image src={photos.dogAndCat} alt="" fill preload sizes="(min-width: 1280px) 1232px, 100vw" className="object-cover object-[center_60%] opacity-30" />
          <div className="absolute inset-0 bg-linear-to-r from-brand-800 via-brand-800/85 to-brand-800/30" />
          <div className="relative grid gap-8 px-6 py-12 sm:px-10 sm:py-16 lg:grid-cols-[1.3fr_1fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-extrabold uppercase tracking-wider">
                <Sparkles className="size-4 text-mango-300" aria-hidden="true" /> {store.name} Club
              </span>
              <h1 className="mt-4 text-4xl font-semibold leading-tight sm:text-6xl">Tienda de puntos</h1>
              <p className="mt-4 max-w-lg text-lg text-white/90">
                Cada compra suma. Juntá puntos y canjealos por snacks, juguetes, envíos gratis y descuentos.
              </p>
            </div>
            <PointsBalance />
          </div>
        </div>
      </section>

      <section className="container-page mt-12">
        <ol className="grid gap-4 md:grid-cols-3">
          {stepsFor(store).map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="flex gap-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-600 text-white">
                <Icon className="size-6" aria-hidden="true" />
              </span>
              <span>
                <span className="text-xs font-extrabold uppercase tracking-wider text-brand-600">Paso {i + 1}</span>
                <span className="block font-display text-xl font-semibold">{title}</span>
                <span className="mt-1 block text-sm text-gray-600">{text}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="container-page mt-14">
        <SectionHeading
          title="Premios para canjear"
          subtitle={
            store.demoMode
              ? "Los premios y sus puntos son de ejemplo: los define el local."
              : "Elegí tu premio y canjealo con tus puntos."
          }
        />
        <RewardsGrid rewards={rewards} />
      </section>

      <section id="preguntas" className="container-page mt-14 scroll-mt-40">
        <SectionHeading title="Preguntas frecuentes" subtitle="Reglas de ejemplo, hasta que el local defina las suyas." />
        <div className="grid gap-3 md:grid-cols-2">
          {faqsFor(store).map((faq) => (
            <details key={faq.q} className="group rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 open:ring-brand-200">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-bold">
                {faq.q}
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700 transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-gray-600">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
