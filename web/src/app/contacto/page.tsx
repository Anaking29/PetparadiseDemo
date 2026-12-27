import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CalendarClock, Clock, Mail, MapPin, Navigation, Phone, Store, Truck, type LucideIcon } from "lucide-react";
import { ContactForm } from "@/components/contact/ContactForm";
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "@/components/icons";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHero, SectionHeading } from "@/components/ui/Section";
import { photos } from "@/data/images";
import { getStore } from "@/lib/catalog";
import { pointsEnabled } from "@/lib/puntos-source";
import { storeData } from "@/lib/seo";
import { shippingDetails } from "@/lib/shipping";
import type { StoreSettings } from "@/lib/types";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Escribinos por WhatsApp, llamanos o visitanos en el local. Envíos a domicilio y retiro en el local.",
};

function shippingInfoFor(store: StoreSettings) {
  return [
    {
      icon: Truck,
      title: "Envío a domicilio",
      text: shippingDetails(store.shipping),
      // A veces se puede llegar un poco más lejos, así que el local prefiere que le pregunten.
      link: {
        label: "Preguntar si llegan a mi casa",
        href: whatsappLink(store.whatsapp, `¡Hola ${store.name}! Quería saber si hacen envíos a esta dirección: `),
      },
    },
    {
      icon: Store,
      title: "Retiro en el local",
      text: "Sin cargo. Hacé tu pedido y te avisamos por WhatsApp cuando esté listo para retirar.",
    },
    {
      icon: CalendarClock,
      title: "Día y horario",
      text: "Cuando confirmamos tu pedido, coordinamos con vos el día y la franja horaria de entrega.",
    },
  ];
}

export default async function ContactoPage() {
  const store = await getStore();
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(store.contact.mapsQuery)}`;
  return (
    <>
      <JsonLd data={storeData(store)} />
      <PageHero
        title="Contacto"
        subtitle="¿Tenés una duda o querés hacer un pedido? Escribinos y te ayudamos a elegir lo mejor para tu mascota."
        image={photos.contactBanner}
        crumbs={[{ label: "Contacto" }]}
      />

      <section className="container-page mt-10 grid items-start gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4">
          <a
            href={whatsappLink(store.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 rounded-3xl bg-whatsapp p-6 text-ink shadow-sm transition hover:bg-whatsapp-dark"
          >
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white text-whatsapp-dark">
              <WhatsAppIcon className="size-8" />
            </span>
            <span>
              <span className="block font-display text-2xl font-semibold">Escribinos por WhatsApp</span>
              <span className="block font-semibold">Es la forma más rápida. Te respondemos en el horario de atención.</span>
            </span>
          </a>

          <ul className="divide-y divide-black/5 rounded-3xl bg-white px-2 shadow-sm ring-1 ring-black/5">
            <InfoRow icon={Phone} title="Teléfono">
              <a href={`tel:${store.contact.phone.replace(/\D/g, "")}`} className="hover:text-brand-700">
                {store.contact.phone}
              </a>
            </InfoRow>
            {store.contact.email && (
              <InfoRow icon={Mail} title="Email">
                <a href={`mailto:${store.contact.email}`} className="[overflow-wrap:anywhere] hover:text-brand-700">
                  {store.contact.email}
                </a>
              </InfoRow>
            )}
            <InfoRow icon={MapPin} title="Dirección">
              {store.contact.address}
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 flex w-fit items-center gap-1.5 text-sm font-extrabold text-brand-700 hover:underline"
              >
                <Navigation className="size-4" aria-hidden="true" /> Cómo llegar
              </a>
            </InfoRow>
            <InfoRow icon={Clock} title="Horarios">
              {store.contact.hours.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </InfoRow>
            <li className="flex items-center gap-3 p-4">
              <span className="mr-auto text-xs font-extrabold uppercase tracking-wider text-gray-500">Seguinos en redes</span>
              <a
                href={store.contact.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="grid size-11 place-items-center rounded-full bg-brand-50 text-brand-700 transition hover:bg-brand-100"
              >
                <InstagramIcon className="size-5" />
              </a>
              {store.contact.facebook && (
                <a
                  href={store.contact.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="grid size-11 place-items-center rounded-full bg-brand-50 text-brand-700 transition hover:bg-brand-100"
                >
                  <FacebookIcon className="size-5" />
                </a>
              )}
            </li>
          </ul>
        </div>

        <ContactForm points={pointsEnabled()} />
      </section>

      <section id="envios" className="container-page mt-16 scroll-mt-40">
        <SectionHeading title="Envíos y retiros" />
        <ul className="grid gap-4 md:grid-cols-3">
          {shippingInfoFor(store).map(({ icon: Icon, title, text, link }) => (
            <li key={title} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5">
              <span className="grid size-12 place-items-center rounded-2xl bg-mango-100 text-mango-700">
                <Icon className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-xl font-semibold">{title}</h3>
              <p className="mt-1 text-gray-600">{text}</p>
              {link && (
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex w-fit items-center gap-1.5 text-sm font-extrabold text-brand-700 hover:underline"
                >
                  <WhatsAppIcon className="size-4 text-whatsapp-dark" /> {link.label}
                </a>
              )}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function InfoRow({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-4 p-4">
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-gray-500">{title}</h2>
        <div className="mt-0.5 font-semibold">{children}</div>
      </div>
    </li>
  );
}
