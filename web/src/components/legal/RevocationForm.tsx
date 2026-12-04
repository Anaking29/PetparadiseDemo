"use client";

import { useState } from "react";
import { CircleCheck, Mail } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { useStore } from "@/components/layout/StoreProvider";
import { whatsappLink } from "@/lib/whatsapp";

const fieldClass =
  "mt-1.5 w-full rounded-xl bg-cream px-4 py-3 ring-1 ring-black/10 outline-none focus:ring-2 focus:ring-brand-400";

type Via = "whatsapp" | "email";

export function RevocationForm() {
  const store = useStore();
  const [sent, setSent] = useState<{ via: Via; url: string } | null>(null);

  if (sent) {
    return (
      <div role="status" className="rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-black/5">
        <CircleCheck className="mx-auto size-14 text-brand-600" aria-hidden="true" />
        <h2 className="mt-4 text-2xl font-semibold">¡Ya casi está!</h2>
        <p className="mx-auto mt-2 max-w-md text-gray-600">
          Enviá el mensaje que se abrió {sent.via === "whatsapp" ? "en WhatsApp" : "en tu email"}. Dentro de las 24 horas te
          respondemos por el mismo medio con tu código de arrepentimiento.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a
            href={sent.url}
            target={sent.via === "whatsapp" ? "_blank" : undefined}
            rel="noopener noreferrer"
            className="rounded-xl bg-brand-600 px-5 py-3 font-extrabold text-white hover:bg-brand-700"
          >
            Volver a abrir el mensaje
          </a>
          <button type="button" onClick={() => setSent(null)} className="rounded-xl bg-brand-50 px-5 py-3 font-extrabold text-brand-800 hover:bg-brand-100">
            Completar de nuevo
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const submitter = (event.nativeEvent as SubmitEvent).submitter;
        const via: Via = submitter instanceof HTMLButtonElement && submitter.value === "email" ? "email" : "whatsapp";
        const field = (key: string) => String(data.get(key) ?? "").trim();
        const text = [
          "Solicitud de arrepentimiento de compra (Botón de arrepentimiento)",
          `Nombre: ${field("nombre")}`,
          `Email: ${field("email")}`,
          field("telefono") && `Teléfono: ${field("telefono")}`,
          field("pedido") && `Número de pedido: ${field("pedido")}`,
          `Producto/s: ${field("productos")}`,
          field("comentarios") && `Comentarios: ${field("comentarios")}`,
        ]
          .filter(Boolean)
          .join("\n");

        if (via === "email") {
          const url = `mailto:${store.contact.email}?subject=${encodeURIComponent("Botón de arrepentimiento")}&body=${encodeURIComponent(text)}`;
          window.location.href = url;
          setSent({ via, url });
        } else {
          const url = whatsappLink(store.whatsapp, text);
          window.open(url, "_blank", "noopener,noreferrer");
          setSent({ via, url });
        }
      }}
      className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 sm:p-8"
    >
      <h2 className="text-2xl font-semibold">Cancelá tu compra</h2>
      <p className="mt-1 text-sm text-gray-600">Los campos con * son obligatorios.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Field name="nombre" label="Nombre y apellido *" required autoComplete="name" className="sm:col-span-2" />
        <Field name="email" label="Email *" type="email" required autoComplete="email" />
        <Field name="telefono" label="Teléfono" type="tel" autoComplete="tel" />
        <Field name="pedido" label="Número de pedido (si lo tenés)" className="sm:col-span-2" />
      </div>

      <label htmlFor="arr-productos" className="mt-4 block text-sm font-extrabold">
        ¿Qué producto o productos querés devolver? *
      </label>
      <textarea id="arr-productos" name="productos" required rows={3} className={`${fieldClass} resize-y`} />

      <label htmlFor="arr-comentarios" className="mt-4 block text-sm font-extrabold">
        Comentarios
      </label>
      <textarea id="arr-comentarios" name="comentarios" rows={2} className={`${fieldClass} resize-y`} />

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="submit"
          value="whatsapp"
          className="flex items-center gap-2 rounded-2xl bg-whatsapp px-6 py-3.5 font-extrabold text-ink transition hover:bg-whatsapp-dark"
        >
          <WhatsAppIcon className="size-5" /> Enviar por WhatsApp
        </button>
        <button
          type="submit"
          value="email"
          className="flex items-center gap-2 rounded-2xl bg-brand-50 px-6 py-3.5 font-extrabold text-brand-800 transition hover:bg-brand-100"
        >
          <Mail className="size-5" aria-hidden="true" /> Enviar por email
        </button>
      </div>

      <p className="mt-5 rounded-xl bg-mango-100 px-4 py-3 text-xs font-semibold text-mango-700">
        Versión de prueba: en la versión final este formulario se envía directo desde la web y el código de arrepentimiento te
        llega por email automáticamente.
      </p>
    </form>
  );
}

function Field({
  name,
  label,
  type = "text",
  required,
  autoComplete,
  className,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  className?: string;
}) {
  const id = `arr-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-extrabold">
        {label}
      </label>
      <input id={id} name={name} type={type} required={required} autoComplete={autoComplete} className={fieldClass} />
    </div>
  );
}
