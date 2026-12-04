import { WhatsAppIcon } from "@/components/icons";
import { getStore } from "@/lib/catalog";
import { whatsappLink } from "@/lib/whatsapp";

export async function WhatsAppButton() {
  const store = await getStore();
  return (
    <a
      href={whatsappLink(store.whatsapp)}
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
