import Link from "next/link";
import { Store } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { getStore } from "@/lib/catalog";
import { whatsappLink } from "@/lib/whatsapp";

/**
 * Lo que muestran el carrito, la cuenta y la tienda de puntos mientras no se puede comprar en la página
 * (store.onlineShop). Así un enlace viejo o compartido no lleva a una página rota.
 */
export async function ShopComingSoon({ title }: { title: string }) {
  const store = await getStore();
  return (
    <div className="mx-auto mt-4 max-w-2xl rounded-[2rem] bg-white px-6 py-10 text-center shadow-sm ring-1 ring-black/5 sm:px-12 sm:py-14">
      <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-brand-50 text-brand-600">
        <Store className="size-8" aria-hidden="true" />
      </span>
      <h1 className="mt-5 text-3xl font-semibold sm:text-4xl">{title}</h1>
      <p className="mx-auto mt-3 max-w-lg text-gray-600">
        Por ahora la página es para ver los productos y los precios. Para hacer un pedido o una consulta, escribinos
        por WhatsApp o visitanos en el local.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <a
          href={whatsappLink(store.whatsapp)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-2xl bg-whatsapp px-6 py-3.5 font-extrabold text-ink transition hover:bg-whatsapp-dark"
        >
          <WhatsAppIcon className="size-5" /> Escribinos por WhatsApp
        </a>
        <Link href="/" className="rounded-2xl bg-brand-600 px-6 py-3.5 font-extrabold text-white transition hover:bg-brand-700">
          Ver los productos
        </Link>
      </div>
    </div>
  );
}
