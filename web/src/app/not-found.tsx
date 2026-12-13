import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { photos } from "@/data/images";

export const metadata: Metadata = { title: "Página no encontrada" };

const links = [
  { href: "/perros", label: "Perros" },
  { href: "/gatos", label: "Gatos" },
  { href: "/otras-mascotas", label: "Otras mascotas" },
  { href: "/contacto", label: "Contacto" },
];

// Se carga con todas las páginas: va sin componentes interactivos (solo Link).
export default function NotFound() {
  return (
    <section className="container-page pt-10">
      <div className="grid overflow-hidden rounded-[2rem] bg-white shadow-sm ring-1 ring-black/5 md:grid-cols-2">
        <div className="relative min-h-72 md:min-h-[28rem]">
          <Image src={photos.notFoundDog} alt="Perro mirando a cámara con cara de curiosidad" fill loading="eager" sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
        <div className="flex flex-col justify-center p-8 sm:p-12">
          <p className="font-display text-7xl font-bold text-brand-600">404</p>
          <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">¡Ups! Esta página se fue a pasear</h1>
          <p className="mt-3 text-gray-600">
            No encontramos lo que buscabas. Probá con el buscador de arriba o elegí una sección.
          </p>
          <Link
            href="/"
            className="mt-6 self-start rounded-2xl bg-brand-600 px-6 py-3.5 font-extrabold text-white transition hover:bg-brand-700"
          >
            Volver al inicio
          </Link>
          <ul className="mt-6 flex flex-wrap gap-2">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="block rounded-full bg-brand-50 px-4 py-2 text-sm font-bold text-brand-800 hover:bg-brand-100">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
