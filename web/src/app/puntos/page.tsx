import type { Metadata } from "next";
import Image from "next/image";
import { Gift, IdCard, Sparkles } from "lucide-react";
import { ShopComingSoon } from "@/components/layout/ShopComingSoon";
import { PointsCheck, PointsProvider, Rewards } from "@/components/points/Points";
import { Breadcrumbs, SectionHeading } from "@/components/ui/Section";
import { photos } from "@/data/images";
import { getStore } from "@/lib/catalog";
import { formatARS, formatPoints } from "@/lib/format";
import { pointsFor, type PointsProgram } from "@/lib/puntos";
import { getPointsProgram, pointsEnabled } from "@/lib/puntos-source";
import type { StoreSettings } from "@/lib/types";
import { whatsappLink } from "@/lib/whatsapp";

export function generateMetadata(): Metadata {
  return {
    title: "Puntos",
    description: "Mirá con tu DNI cuántos puntos tenés y qué premios podés canjear en el local.",
    // Mientras están apagados, que Google no muestre una página que dice "Próximamente".
    robots: pointsEnabled() ? undefined : { index: false },
  };
}

function stepsFor(program: PointsProgram | null) {
  return [
    {
      icon: IdCard,
      title: "Decinos tu DNI al pagar",
      text: program
        ? `Cada ${formatARS(10000)} sumás ${formatPoints(pointsFor(10000, program.pesosPerPoint))}. Una compra de ${formatARS(38900)} suma ${formatPoints(pointsFor(38900, program.pesosPerPoint))}.`
        : "Con cada compra en el local sumás puntos.",
    },
    { icon: Sparkles, title: "Mirá cuántos tenés", text: "Acá, cuando quieras, con tu DNI y sin contraseña." },
    { icon: Gift, title: "Canjealos en el local", text: "Vení con tu DNI y elegí el premio. Los puntos se descuentan en el momento." },
  ];
}

export default async function PuntosPage() {
  const store = await getStore();
  if (!pointsEnabled()) {
    return (
      <section className="container-page pt-6">
        <Breadcrumbs items={[{ label: "Puntos" }]} />
        <ShopComingSoon title="Próximamente: puntos con tus compras" />
      </section>
    );
  }
  const program = await getPointsProgram();
  return (
    <PointsProvider program={program}>
      <section className="container-page pt-6">
        <Breadcrumbs items={[{ label: "Puntos" }]} />
        <div className="relative mt-4 overflow-hidden rounded-[2rem] bg-brand-700 text-white">
          <Image src={photos.dogAndCat} alt="" fill preload sizes="(min-width: 1280px) 1232px, 100vw" className="object-cover object-[center_60%] opacity-30" />
          <div className="absolute inset-0 bg-linear-to-r from-brand-800 via-brand-800/85 to-brand-800/30" />
          <div className="relative grid gap-7 px-5 py-8 sm:px-10 sm:py-14 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-12">
            <div>
              <h1 className="text-4xl font-semibold leading-tight sm:text-6xl">¿Cuántos puntos tenés?</h1>
              <p className="mt-3 max-w-lg text-lg text-white/90 sm:mt-4">
                Cada compra en el local suma. Mirá cuántos puntos juntaste y qué podés canjear.
              </p>
            </div>
            <PointsCheck />
          </div>
        </div>
      </section>

      <Rewards />

      <section id="como-funciona" className="container-page mt-14 scroll-mt-40">
        <SectionHeading title="Cómo funciona" />
        <ol className="grid gap-4 md:grid-cols-3">
          {stepsFor(program).map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-600 text-white">
                <Icon className="size-6" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-display text-xl font-semibold">{title}</span>
                <span className="mt-1 block text-sm text-gray-600">{text}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <PrivacyNotice store={store} />
    </PointsProvider>
  );
}

/**
 * Lo que hay que informar antes de pedir el DNI: artículo 6 de la Ley 25.326 y Resolución AAIP 14/2018, de donde sale
 * el último párrafo, que va textual. Dice lo mismo que la pestaña Cartel de la planilla de puntos: si cambia uno,
 * hay que cambiar el otro.
 */
function PrivacyNotice({ store }: { store: StoreSettings }) {
  return (
    <section id="tus-datos" className="container-page mt-14 scroll-mt-40">
      <div className="rounded-3xl bg-white p-6 text-sm leading-relaxed text-gray-700 shadow-sm ring-1 ring-black/5 sm:p-8">
        <h2 className="text-xl font-semibold text-ink">Qué hacemos con tu DNI</h2>
        <p className="mt-3">
          Lo guardamos junto con lo que pagaste en cada compra, en una planilla privada del local (en Google), solo para
          sumar tus puntos y canjear premios. No se lo damos a nadie. En la página, quien escriba tu DNI ve cuántos puntos
          tenés y nada más.
        </p>
        <p className="mt-3">
          Darlo es voluntario: si preferís no hacerlo, comprás igual, pero no sumás puntos. Fijate que lo carguemos bien: si
          el número está mal, los puntos no te quedan a vos.
        </p>
        <p className="mt-3">
          El responsable es {store.name}, {store.contact.address}. Podés pedirnos ver, corregir o borrar tus datos, gratis,
          en el local o{" "}
          <a
            href={whatsappLink(store.whatsapp, `¡Hola ${store.name}! Quería consultar por mis datos del sistema de puntos.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-brand-700 underline"
          >
            por WhatsApp
          </a>
          .
        </p>
        <p className="mt-3 text-xs text-gray-600">
          La AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA, en su carácter de Órgano de Control de la Ley N° 25.326, tiene la
          atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por
          incumplimiento de las normas vigentes en materia de protección de datos personales.
        </p>
      </div>
    </section>
  );
}
