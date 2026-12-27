"use client";

import { useEffect, useSyncExternalStore } from "react";
import { WhatsAppIcon } from "@/components/icons";
import { createMemoryStore } from "@/lib/local-store";
import { whatsappLink } from "@/lib/whatsapp";
import { useStore } from "./StoreProvider";

/** El mensaje que pidió la página que se está viendo. undefined: el general, de los datos del local. */
const pageMessage = createMemoryStore<string | undefined>(undefined);

/**
 * Cambia el mensaje del botón flotante mientras se ve la página que lo pone (la ficha de un producto, por ejemplo).
 * No alcanza con mirar si está en la página: al pasar a otra, Next.js no borra la anterior, la deja escondida.
 */
export function WhatsAppMessage({ message }: { message: string }) {
  useEffect(() => {
    pageMessage.set(message);
    return () => {
      if (pageMessage.get() === message) pageMessage.set(undefined);
    };
  }, [message]);
  return null;
}

/** El botón flotante de todas las páginas. */
export function WhatsAppButton() {
  const store = useStore();
  const message = useSyncExternalStore(pageMessage.subscribe, pageMessage.get, pageMessage.getServerSnapshot);
  return (
    <a
      href={whatsappLink(store.whatsapp, message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribinos por WhatsApp"
      className="group fixed bottom-5 right-5 z-30 flex items-center gap-3 sm:bottom-6 sm:right-6"
    >
      <span className="pointer-events-none hidden translate-x-2 rounded-full bg-white px-4 py-2 text-sm font-extrabold text-ink opacity-0 shadow-lg ring-1 ring-black/5 transition group-hover:translate-x-0 group-hover:opacity-100 sm:block">
        ¿Te ayudamos? Escribinos
      </span>
      <span className="relative grid size-14 place-items-center rounded-full bg-whatsapp text-white shadow-xl shadow-whatsapp/30 transition group-hover:scale-105 group-hover:bg-whatsapp-dark">
        <span className="absolute inset-0 animate-ping rounded-full bg-whatsapp/40 [animation-duration:2.5s]" aria-hidden="true" />
        <WhatsAppIcon className="relative size-7" />
      </span>
    </a>
  );
}
