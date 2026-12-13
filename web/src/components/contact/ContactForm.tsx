"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { useStore } from "@/components/layout/StoreProvider";
import { whatsappLink } from "@/lib/whatsapp";

const allTopics = ["Consulta sobre un producto", "Quiero hacer un pedido", "Envíos y retiros", "Tienda de puntos", "Otro tema"];

const fieldClass =
  "mt-1.5 w-full rounded-xl bg-cream px-4 py-3 ring-1 ring-black/10 outline-none focus:ring-2 focus:ring-brand-400";

export function ContactForm() {
  const store = useStore();
  // La tienda de puntos existe solo si se puede comprar en la página.
  const topics = store.onlineShop ? allTopics : allTopics.filter((topic) => topic !== "Tienda de puntos");
  const [name, setName] = useState("");
  const [topic, setTopic] = useState(topics[0]);
  const [message, setMessage] = useState("");
  const [sentUrl, setSentUrl] = useState<string | null>(null);

  const text = [`¡Hola ${store.name}! Soy ${name.trim()}.`, `Motivo: ${topic}`, "", message.trim()].join("\n");
  // Sin el email del local, la consulta va solo por WhatsApp.
  const mailto =
    store.contact.email &&
    `mailto:${store.contact.email}?subject=${encodeURIComponent(topic)}&body=${encodeURIComponent(text)}`;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const url = whatsappLink(store.whatsapp, text);
        window.open(url, "_blank", "noopener,noreferrer");
        setSentUrl(url);
      }}
      className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 sm:p-8"
    >
      <h2 className="text-2xl font-semibold sm:text-3xl">Dejanos tu consulta</h2>
      <p className="mt-1 text-gray-600">Completá estos datos y se abre WhatsApp con tu mensaje listo para enviar.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="block text-sm font-extrabold">
            Tu nombre
          </label>
          <input
            id="contact-name"
            required
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="contact-topic" className="block text-sm font-extrabold">
            Motivo
          </label>
          <select id="contact-topic" value={topic} onChange={(event) => setTopic(event.target.value)} className={fieldClass}>
            {topics.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </div>
      </div>

      <label htmlFor="contact-message" className="mt-4 block text-sm font-extrabold">
        Mensaje
      </label>
      <textarea
        id="contact-message"
        required
        rows={5}
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        placeholder="Por ejemplo: ¿tienen Dogui Adultos 21 kg? ¿Hacen envíos a mi barrio?"
        className={`${fieldClass} resize-y`}
      />

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          className="flex items-center gap-2 rounded-2xl bg-whatsapp px-6 py-3.5 font-extrabold text-ink transition hover:bg-whatsapp-dark"
        >
          <WhatsAppIcon className="size-5" /> Enviar por WhatsApp
        </button>
        {mailto && (
          <a href={mailto} className="flex items-center gap-2 rounded-2xl px-4 py-3.5 font-bold text-brand-700 transition hover:bg-brand-50">
            <Mail className="size-5" aria-hidden="true" /> Prefiero mandar un email
          </a>
        )}
      </div>

      {sentUrl && (
        <p role="status" className="mt-4 rounded-xl bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-800">
          ¡Listo! Se abrió WhatsApp con tu mensaje. Si no se abrió,{" "}
          <a href={sentUrl} target="_blank" rel="noopener noreferrer" className="underline">
            tocá acá
          </a>
          .
        </p>
      )}
    </form>
  );
}
