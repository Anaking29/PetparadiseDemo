import type { Metadata } from "next";
import { Clock, FileText, RotateCcw } from "lucide-react";
import { RevocationForm } from "@/components/legal/RevocationForm";
import { Breadcrumbs } from "@/components/ui/Section";
import { getStore } from "@/lib/catalog";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Botón de arrepentimiento",
  description: "Si compraste online, tenés 10 días corridos para arrepentirte de tu compra. Completá el formulario para cancelarla.",
};

const steps = [
  {
    icon: FileText,
    title: "Completá el formulario",
    text: "Con tus datos y lo que compraste. No hace falta tener cuenta ni iniciar sesión.",
  },
  {
    icon: Clock,
    title: "Te mandamos tu código",
    text: "Dentro de las 24 horas te respondemos por el mismo medio con tu código de arrepentimiento.",
  },
  {
    icon: RotateCcw,
    title: "Coordinamos la devolución",
    text: "Los gastos de devolución corren por nuestra cuenta y te devolvemos lo que pagaste.",
  },
];

export default async function ArrepentimientoPage() {
  const store = await getStore();
  return (
    <section className="container-page pt-6">
      <Breadcrumbs items={[{ label: "Botón de arrepentimiento" }]} />
      <div className="mt-4 grid items-start gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h1 className="text-3xl font-semibold sm:text-5xl">Botón de arrepentimiento</h1>
          <p className="mt-4 text-lg text-gray-700">
            Si compraste en nuestra web, tenés <strong>10 días corridos</strong> para arrepentirte de la compra, contados
            desde que recibiste el producto o desde que hiciste la compra (lo último que haya pasado). No tiene ningún costo
            para vos.
          </p>

          <ol className="mt-8 space-y-4">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="flex gap-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5">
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

          <p className="mt-8 text-sm text-gray-600">
            Es un derecho que te da el artículo 34 de la Ley 24.240 de Defensa del Consumidor. ¿Preferís cambiar el producto
            en vez de devolverlo?{" "}
            <a
              href={whatsappLink(store.whatsapp, `¡Hola ${store.name}! Quería cambiar un producto que compré.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-brand-700 underline"
            >
              Escribinos por WhatsApp
            </a>
            .
          </p>
        </div>

        <RevocationForm />
      </div>
    </section>
  );
}
