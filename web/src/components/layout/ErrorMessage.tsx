"use client";

import { WhatsAppIcon } from "@/components/icons";
import { whatsappLink } from "@/lib/whatsapp";
import { useStore } from "./StoreProvider";

/** El aviso de que algo falló. Lo usan app/error.tsx (una página) y app/global-error.tsx (la página entera). */
export function ErrorMessage({ retry }: { retry: () => void }) {
  const store = useStore();
  return (
    <section className="container-page pt-10">
      <div className="flex flex-col items-center rounded-3xl bg-white px-6 py-16 text-center shadow-sm ring-1 ring-black/5">
        <h1 className="text-3xl font-semibold sm:text-4xl">¡Ups! Algo no anduvo</h1>
        <p className="mt-3 max-w-md text-gray-600">Probá de nuevo en un ratito. Si sigue igual, escribinos por WhatsApp y te ayudamos.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => retry()}
            className="rounded-2xl bg-brand-600 px-6 py-3.5 font-extrabold text-white transition hover:bg-brand-700"
          >
            Probar de nuevo
          </button>
          <a
            href={whatsappLink(store.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-2xl bg-whatsapp px-6 py-3.5 font-extrabold text-ink transition hover:bg-whatsapp-dark"
          >
            <WhatsAppIcon className="size-5" /> WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
