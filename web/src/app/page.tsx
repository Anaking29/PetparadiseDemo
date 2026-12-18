import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  CreditCard,
  Gift,
  MapPin,
  MessageCircle,
  ShoppingBag,
  Sparkles,
  Store,
  Tag,
  Truck,
  UserRound,
} from "lucide-react";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { WhatsAppIcon } from "@/components/icons";
import { ProductCarousel } from "@/components/product/ProductCarousel";
import { ProductGrid } from "@/components/product/ProductGrid";
import { SectionHeading } from "@/components/ui/Section";
import { payments } from "@/config/store";
import { photos } from "@/data/images";
import {
  getBanners,
  getBestSellers,
  getBrandsInUse,
  getProductsByCategory,
  getProductsBySpecies,
  getPromoProducts,
  getStore,
} from "@/lib/catalog";
import { longDate } from "@/lib/dates";
import { cn, formatARS, formatNumber } from "@/lib/format";
import { promoSummary } from "@/lib/product";
import { shippingSummary } from "@/lib/shipping";
import type { Product, Species, StoreSettings } from "@/lib/types";
import { whatsappLink } from "@/lib/whatsapp";

// Lo que no está confirmado (por ejemplo, las cuotas) no se promete.
function benefitsFor({ shipping, installments, onlineShop }: StoreSettings) {
  const advice = { icon: MessageCircle, title: "Te asesoramos", text: "Escribinos por WhatsApp" };
  return [
    { icon: Truck, ...shippingSummary(shipping) },
    { icon: Store, title: "Retiro en el local", text: "Sin cargo, listo en el día" },
    installments
      ? { icon: CreditCard, title: `${installments.count} cuotas sin interés`, text: "Con tarjetas de crédito" }
      : onlineShop
        ? advice
        : { icon: CreditCard, title: "Medios de pago", text: payments.summary },
    // Los puntos se suman comprando en la página: sin compras, va el asesoramiento por WhatsApp.
    onlineShop ? { icon: Sparkles, title: "Sumá puntos", text: "Canjealos por premios" } : advice,
  ];
}

// Las tarjetas de "Comprá por categoría". Se muestran las que tienen productos, hasta 6
// (Otras mascotas va última: si sobra, igual está en las tarjetas por mascota).
const categoryTiles: { label: string; species: Species; category?: string; image: string }[] = [
  { label: "Alimento para perros", species: "perros", category: "alimento-seco", image: photos.catDogFood },
  { label: "Alimento para gatos", species: "gatos", category: "alimento-seco", image: photos.catCatFood },
  { label: "Snacks y premios", species: "perros", category: "snacks", image: photos.catDogSnacks },
  { label: "Juguetes", species: "perros", category: "juguetes", image: photos.catDogToys },
  { label: "Accesorios", species: "perros", category: "accesorios", image: photos.catDogAccessories },
  { label: "Piedras sanitarias", species: "gatos", category: "sanitarios", image: photos.catLitter },
  { label: "Otras mascotas", species: "otras-mascotas", image: photos.otherPetsTile },
];

const tileColumns: Record<number, string> = {
  1: "lg:grid-cols-4",
  2: "lg:grid-cols-4",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
  6: "lg:grid-cols-6",
};

const speciesTiles: { species: Species; label: string; image: string; alt: string; tone: string }[] = [
  { species: "perros", label: "Perros", image: photos.dogTile, alt: "Golden retriever sonriendo", tone: "bg-brand-200" },
  { species: "gatos", label: "Gatos", image: photos.catTile, alt: "Gato tricolor sentado", tone: "bg-mango-200" },
  { species: "otras-mascotas", label: "Otras mascotas", image: photos.otherPetsTile, alt: "Conejo blanco en el jardín", tone: "bg-coral-100" },
];

/** Cuántas marcas entran en "Marcas que amamos": las que tienen más productos. */
const HOME_BRANDS = 9;

/** Cuántas promos entran en el carrusel del inicio. Todas están en /promociones. */
const HOME_PROMOS = 12;

/** Las promos, en un recuadro de color. Los textos salen de las promos de la planilla: no hay que cambiarlos a mano. */
function PromoSection({ products }: { products: Product[] }) {
  const { headline, until } = promoSummary(products);
  return (
    <section className="container-page mt-10" aria-labelledby="promos-titulo">
      <div className="relative overflow-hidden rounded-[2rem] bg-mango-100 px-4 pt-7 ring-1 ring-mango-200 sm:px-8 sm:pt-9">
        <span className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-mango-200/80" aria-hidden="true" />
        <span className="pointer-events-none absolute -left-12 top-28 size-28 rounded-full bg-coral-100" aria-hidden="true" />
        <div className="relative mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-coral-500 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
              <Tag className="size-3.5" aria-hidden="true" /> Promos
            </span>
            <h2 id="promos-titulo" className="mt-3 text-4xl font-semibold leading-none sm:text-5xl">
              {headline}
            </h2>
            <p className="mt-2 text-gray-700">
              En productos seleccionados{until ? `, hasta el ${longDate(until)}` : ", por tiempo limitado"}.
            </p>
          </div>
          <Link
            href="/promociones"
            className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-extrabold text-white transition hover:bg-brand-800"
          >
            Ver todas las promos <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="relative">
          <ProductCarousel products={products.slice(0, HOME_PROMOS)} label="Promos" />
        </div>
      </div>
    </section>
  );
}

export default async function HomePage() {
  const [promos, bestSellers, banners, store, brandsInUse, tileCounts, speciesCounts] = await Promise.all([
    getPromoProducts(),
    getBestSellers(),
    getBanners(),
    getStore(),
    getBrandsInUse(),
    Promise.all(
      categoryTiles.map(async (tile) =>
        (tile.category ? await getProductsByCategory(tile.species, tile.category) : await getProductsBySpecies(tile.species))
          .length,
      ),
    ),
    Promise.all(speciesTiles.map(async (tile) => (await getProductsBySpecies(tile.species)).length)),
  ]);
  const tiles = categoryTiles.filter((_, i) => tileCounts[i] > 0).slice(0, 6);
  const pets = speciesTiles.filter((_, i) => speciesCounts[i] > 0);
  const homeBrands = brandsInUse.slice(0, HOME_BRANDS).sort((a, b) => a.name.localeCompare(b.name, "es"));

  return (
    <>
      <h1 className="sr-only">{store.name}: pet shop online con alimentos, snacks y accesorios para perros, gatos y otras mascotas</h1>
      <HeroCarousel slides={banners} />

      {/* Beneficios */}
      <section className="container-page mt-6" aria-label="Beneficios">
        <ul className="grid grid-cols-2 gap-3 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-5 lg:grid-cols-4">
          {benefitsFor(store).map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-center gap-3 rounded-2xl p-2">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                <Icon className="size-6" aria-hidden="true" />
              </span>
              <span className="leading-tight">
                <span className="block font-extrabold">{title}</span>
                <span className="text-sm text-gray-500">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Promos: arriba de todo, para que se vean al entrar. Solo mientras hay alguna vigente. */}
      {promos.length > 0 && <PromoSection products={promos} />}

      {/* Perros / Gatos / Otras mascotas (las que tienen productos) */}
      <section
        className={cn("container-page mt-12 grid gap-4 sm:grid-cols-2", pets.length === 3 && "lg:grid-cols-3")}
        aria-label="Comprar por mascota"
      >
        {pets.map((pet, i) => (
          <SpeciesTile
            key={pet.species}
            href={`/${pet.species}`}
            label={pet.label}
            image={pet.image}
            alt={pet.alt}
            tone={pet.tone}
            // La tercera ocupa todo el ancho en tablet, para que no quede un hueco al lado.
            className={i === 2 ? "sm:col-span-2 lg:col-span-1" : undefined}
            sizes={
              pets.length < 3
                ? undefined
                : i === 2
                  ? "(min-width: 1024px) 33vw, 100vw"
                  : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            }
          />
        ))}
      </section>

      {/* Categorías */}
      <section className="container-page mt-12">
        <SectionHeading title="Comprá por categoría" />
        <div className={cn("grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4", tileColumns[tiles.length])}>
          {tiles.map((tile) => (
            <Link
              key={tile.label}
              href={tile.category ? `/${tile.species}/${tile.category}` : `/${tile.species}`}
              className="group relative aspect-[4/5] overflow-hidden rounded-3xl bg-brand-100"
            >
              <Image
                src={tile.image}
                alt=""
                fill
                sizes="(min-width: 1024px) 200px, (min-width: 640px) 33vw, 50vw"
                className="object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-linear-to-t from-brand-950/85 via-brand-950/10 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 font-display text-lg font-semibold leading-tight text-white">
                {tile.label}
                <ArrowRight className="size-5 shrink-0 transition group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Tienda de puntos (solo si se puede comprar en la página) */}
      {store.onlineShop && (
        <section className="container-page mt-16">
          <div className="grid overflow-hidden rounded-[2rem] bg-brand-700 text-white md:grid-cols-[1.15fr_1fr]">
            <div className="p-8 sm:p-12">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-extrabold uppercase tracking-wider">
                <Sparkles className="size-4 text-mango-300" aria-hidden="true" /> Tienda de puntos
              </span>
              <h2 className="mt-4 text-4xl font-semibold leading-tight sm:text-5xl">Cada compra suma. Canjeá tus puntos por premios.</h2>
              <p className="mt-4 max-w-lg text-white/85">
                Sumás 1 punto cada {formatARS(store.points.pesosPerPoint)} que gastás, online o en el local.
                {store.points.welcomeBonus > 0 &&
                  ` Y al crear tu cuenta te regalamos ${formatNumber(store.points.welcomeBonus)} puntos.`}
              </p>
              <ol className="mt-7 grid gap-3 sm:grid-cols-3">
                {[
                  { icon: UserRound, text: "Creá tu cuenta gratis" },
                  { icon: ShoppingBag, text: "Comprá y sumá puntos" },
                  { icon: Gift, text: "Canjealos por premios" },
                ].map(({ icon: Icon, text }, i) => (
                  <li key={text} className="flex items-center gap-3 rounded-2xl bg-white/10 p-3 text-sm font-bold">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-mango-400 text-ink">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-xs text-mango-200">Paso {i + 1}</span>
                      {text}
                    </span>
                  </li>
                ))}
              </ol>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/cuenta" className="rounded-2xl bg-mango-400 px-6 py-3.5 font-extrabold text-ink transition hover:bg-mango-300">
                  Crear mi cuenta
                </Link>
                <Link href="/puntos" className="rounded-2xl bg-white/10 px-6 py-3.5 font-extrabold transition hover:bg-white/20">
                  Ver premios
                </Link>
              </div>
            </div>
            <div className="relative min-h-72">
              <Image src={photos.dogAndCat} alt="Un perro y un gato abrazados en el pasto" fill sizes="(min-width: 768px) 45vw, 100vw" className="object-cover" />
            </div>
          </div>
        </section>
      )}

      {/* Más vendidos (los que tienen "Sí" en la columna Más vendido de la planilla) */}
      {bestSellers.length > 0 && (
        <section className="container-page mt-16">
          <SectionHeading title="Los más vendidos" subtitle="Lo que más eligen nuestros clientes." />
          <ProductGrid products={bestSellers.slice(0, 8)} />
        </section>
      )}

      {/* Marcas */}
      <section className="container-page mt-16">
        <SectionHeading title="Marcas que amamos" href="/marcas" linkLabel="Ver marcas" />
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
          {homeBrands.map((brand) => (
            <Link
              key={brand.slug}
              href={`/marcas/${brand.slug}`}
              className="grid h-20 place-items-center rounded-2xl bg-white px-2 text-center font-display text-lg font-bold leading-tight [overflow-wrap:anywhere] shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-md"
              style={{ color: brand.color }}
            >
              {brand.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Local */}
      <section className="container-page mt-16">
        <div className="grid overflow-hidden rounded-[2rem] bg-white shadow-sm ring-1 ring-black/5 md:grid-cols-2">
          <div className="relative min-h-72">
            <Image src={photos.shopWindow} alt="Gato descansando en la vidriera de una tienda" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className="p-8 sm:p-12">
            <h2 className="text-3xl font-semibold sm:text-4xl">Visitanos en el local</h2>
            <p className="mt-2 text-gray-600">Te asesoramos para elegir el mejor alimento para tu mascota.</p>
            <ul className="mt-6 space-y-4">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-5 shrink-0 text-brand-600" aria-hidden="true" />
                <span className="font-semibold">{store.contact.address}</span>
              </li>
              <li className="flex gap-3">
                <Clock className="mt-0.5 size-5 shrink-0 text-brand-600" aria-hidden="true" />
                <span>
                  {store.contact.hours.map((line) => (
                    <span key={line} className="block font-semibold">
                      {line}
                    </span>
                  ))}
                </span>
              </li>
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(store.contact.mapsQuery)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-2xl bg-brand-600 px-6 py-3.5 font-extrabold text-white transition hover:bg-brand-700"
              >
                Cómo llegar
              </a>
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
        </div>
      </section>
    </>
  );
}

function SpeciesTile({
  href,
  label,
  image,
  alt,
  tone,
  className,
  sizes = "(min-width: 640px) 50vw, 100vw",
}: {
  href: string;
  label: string;
  image: string;
  alt: string;
  tone: string;
  className?: string;
  sizes?: string;
}) {
  return (
    <Link href={href} className={cn("group relative flex h-64 overflow-hidden rounded-[2rem] sm:h-80", tone, className)}>
      <Image src={image} alt={alt} fill sizes={sizes} className="object-cover transition duration-700 group-hover:scale-105" />
      <span className="absolute inset-0 bg-linear-to-t from-brand-950/80 via-brand-950/10 to-transparent" />
      <span className="relative mt-auto p-6 text-white sm:p-8">
        <span className="block text-sm font-extrabold uppercase tracking-widest text-mango-300">Comprá para</span>
        <span className="block font-display text-5xl font-semibold">{label}</span>
        <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-extrabold backdrop-blur transition group-hover:bg-white group-hover:text-brand-800">
          Ver productos <ArrowRight className="size-4" aria-hidden="true" />
        </span>
      </span>
    </Link>
  );
}
