import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { cn } from "@/lib/format";

export function SectionHeading({
  title,
  subtitle,
  href,
  linkLabel = "Ver todo",
}: {
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-2xl font-semibold sm:text-3xl">{title}</h2>
        {subtitle && <p className="mt-1 text-gray-600">{subtitle}</p>}
      </div>
      {href && (
        <Link href={href} className="flex shrink-0 items-center gap-1 text-sm font-extrabold text-brand-700 hover:text-brand-900">
          {linkLabel} <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Migas de pan" className="text-sm text-gray-500">
      <ol className="flex flex-wrap items-center gap-1">
        <li>
          <Link href="/" className="hover:text-brand-700">
            Inicio
          </Link>
        </li>
        {items.map((item) => (
          <li key={item.label} className="flex items-center gap-1">
            <ChevronRight className="size-3.5" aria-hidden="true" />
            {item.href ? (
              <Link href={item.href} className="hover:text-brand-700">
                {item.label}
              </Link>
            ) : (
              <span className="font-semibold text-ink" aria-current="page">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Encabezado de página con foto de fondo. */
export function PageHero({
  title,
  subtitle,
  image,
  crumbs,
  imagePosition = "center",
  className,
}: {
  title: string;
  subtitle?: string;
  image: string;
  crumbs: Crumb[];
  imagePosition?: string;
  className?: string;
}) {
  return (
    <section className="container-page pt-6">
      <Breadcrumbs items={crumbs} />
      <div className={cn("relative mt-4 overflow-hidden rounded-3xl bg-brand-900", className)}>
        <Image
          src={image}
          alt=""
          fill
          preload
          sizes="(min-width: 1280px) 1232px, 100vw"
          className="object-cover"
          style={{ objectPosition: imagePosition }}
        />
        <div className="absolute inset-0 bg-linear-to-r from-brand-950/85 via-brand-950/55 to-brand-950/0" />
        <div className="relative max-w-xl px-6 py-12 text-white sm:px-10 sm:py-16">
          <h1 className="text-4xl font-semibold sm:text-5xl">{title}</h1>
          {subtitle && <p className="mt-3 text-lg text-white/90">{subtitle}</p>}
        </div>
      </div>
    </section>
  );
}
