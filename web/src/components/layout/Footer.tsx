import Image from "next/image";
import Link from "next/link";
import { Clock, Mail, MapPin, Phone, Undo2 } from "lucide-react";
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "@/components/icons";
import { payments } from "@/config/store";
import { getPromoProducts, getStore } from "@/lib/catalog";
import { isShopLink } from "@/lib/shop";
import { whatsappLink } from "@/lib/whatsapp";
import { Logo } from "./Logo";

const shopLinks = [
  { href: "/perros", label: "Perros" },
  { href: "/gatos", label: "Gatos" },
  { href: "/otras-mascotas", label: "Otras mascotas" },
  { href: "/marcas", label: "Marcas" },
  { href: "/promociones", label: "Promociones" },
  { href: "/puntos", label: "Tienda de puntos" },
];

const helpLinks = [
  { href: "/contacto", label: "Contacto" },
  { href: "/contacto#envios", label: "Envíos y retiros" },
  { href: "/puntos#preguntas", label: "Cómo funcionan los puntos" },
  { href: "/cuenta", label: "Mi cuenta" },
  { href: "/arrepentimiento", label: "Botón de arrepentimiento" },
];

export async function Footer() {
  const [store, promos] = await Promise.all([getStore(), getPromoProducts()]);
  // Sin compras en la página, no hay enlaces a la cuenta ni a la tienda de puntos; sin promos, tampoco a Promociones.
  const visible = (links: { href: string; label: string }[]) =>
    links.filter(
      (link) => (store.onlineShop || !isShopLink(link.href)) && (promos.length > 0 || link.href !== "/promociones"),
    );
  return (
    <footer className="mt-20 bg-brand-950 text-brand-100">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.3fr]">
        <div>
          {/* Sobre el verde oscuro del pie el cartel negro del logo se pierde: va sobre su beige, como en Instagram. */}
          <Link href="/" className="inline-block rounded-2xl bg-sand px-4 py-3" aria-label={`${store.name}, ir al inicio`}>
            <Logo name={store.name} className="h-16" />
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-brand-100/80">
            Alimentos, snacks y accesorios para perros, gatos y otras mascotas.{" "}
            {store.onlineShop
              ? "Comprá online, retirá en el local o recibilo en tu casa."
              : "Mirá los precios, consultanos por WhatsApp o visitanos en el local."}
          </p>
          <div className="mt-5 flex gap-2">
            <a href={store.contact.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid size-10 place-items-center rounded-full bg-white/10 transition hover:bg-white/20">
              <InstagramIcon className="size-5" />
            </a>
            {store.contact.facebook && (
              <a href={store.contact.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="grid size-10 place-items-center rounded-full bg-white/10 transition hover:bg-white/20">
                <FacebookIcon className="size-5" />
              </a>
            )}
            <a href={whatsappLink(store.whatsapp)} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="grid size-10 place-items-center rounded-full bg-white/10 transition hover:bg-white/20">
              <WhatsAppIcon className="size-5" />
            </a>
          </div>
        </div>

        <FooterColumn title={store.onlineShop ? "Comprar" : "Productos"} links={visible(shopLinks)} />
        <FooterColumn title="Ayuda" links={visible(helpLinks)} />

        <div>
          <h2 className="font-display text-lg font-semibold text-white">Visitanos</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-mango-300" aria-hidden="true" />
              {store.contact.address}
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 size-4 shrink-0 text-mango-300" aria-hidden="true" />
              <span>
                {store.contact.hours.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </span>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-mango-300" aria-hidden="true" />
              {store.contact.phone}
            </li>
            {store.contact.email && (
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-mango-300" aria-hidden="true" />
                <a href={`mailto:${store.contact.email}`} className="hover:text-white">
                  {store.contact.email}
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-wrap items-center gap-2 py-5 text-xs">
          <span className="mr-1 font-bold text-white">Medios de pago:</span>
          {payments.list.map((payment) => (
            <span key={payment} className="rounded-full bg-white/10 px-3 py-1">
              {payment}
            </span>
          ))}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-3 py-6 text-xs text-brand-100/70 md:flex-row md:items-center md:gap-5">
          {/* A la izquierda, porque a la derecha lo taparía el botón de WhatsApp. */}
          {store.dataFiscal && (
            <a href={store.dataFiscal} target="_blank" rel="noopener" className="w-fit shrink-0">
              {/* La imagen oficial, que sale del sitio de ARCA, como en el código que da para pegar en la página. */}
              <Image
                src="https://www.arca.gob.ar/images/f960/DATAWEB.jpg"
                alt="Data Fiscal"
                width={239}
                height={327}
                unoptimized
                className="h-16 w-auto rounded"
              />
            </a>
          )}
          <p>
            © {store.copyrightYear} {store.name}. Precios en pesos argentinos con IVA incluido.
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2 md:ml-auto">
            <Link href="/arrepentimiento" className="flex items-center gap-1.5 font-bold text-mango-200 hover:text-white">
              <Undo2 className="size-3.5" aria-hidden="true" /> Botón de arrepentimiento
            </Link>
            <a
              href="https://www.argentina.gob.ar/produccion/defensadelconsumidor/formulario"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white"
            >
              Defensa de las y los Consumidores. Para reclamos ingresá aquí
            </a>
          </div>
        </div>
        <p className="container-page pb-6 text-[11px] text-brand-100/50">
          Las fotos de los productos son de referencia: el envase puede cambiar. Las marcas y los envases son de sus dueños. Fotos de
          animales e ilustrativas:{" "}
          <a href="https://unsplash.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
            Unsplash
          </a>
          ; las de alpiste y mijo, Steve Hurst, USDA-NRCS PLANTS Database.
        </p>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h2 className="font-display text-lg font-semibold text-white">{title}</h2>
      <ul className="mt-4 space-y-2.5 text-sm">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="transition hover:text-white">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
