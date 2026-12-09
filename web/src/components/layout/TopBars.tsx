import { MessageCircle, Sparkles, Store, Truck } from "lucide-react";
import { getStore } from "@/lib/catalog";
import { formatARS } from "@/lib/format";

export function DemoBar() {
  return (
    <div className="bg-mango-300 px-4 py-1 text-center text-xs font-bold text-ink">
      Versión de prueba · Los productos, precios y stock son de ejemplo
    </div>
  );
}

export async function AnnouncementBar() {
  const { shipping, onlineShop } = await getStore();
  return (
    <div className="bg-brand-950 text-brand-100">
      <ul className="container-page flex items-center justify-center gap-6 py-2 text-xs font-semibold sm:text-[13px]">
        <li className="flex items-center gap-1.5">
          <Truck className="size-4 text-mango-300" aria-hidden="true" />
          {shipping.freeFrom !== null ? `Envío gratis desde ${formatARS(shipping.freeFrom)}` : "Envíos a domicilio"}
        </li>
        <li className="hidden items-center gap-1.5 sm:flex">
          <Store className="size-4 text-mango-300" aria-hidden="true" />
          Retiro sin cargo en el local
        </li>
        <li className="hidden items-center gap-1.5 md:flex">
          {onlineShop ? (
            <>
              <Sparkles className="size-4 text-mango-300" aria-hidden="true" />
              Sumá puntos con cada compra
            </>
          ) : (
            <>
              <MessageCircle className="size-4 text-mango-300" aria-hidden="true" />
              Consultas y pedidos por WhatsApp
            </>
          )}
        </li>
      </ul>
    </div>
  );
}
