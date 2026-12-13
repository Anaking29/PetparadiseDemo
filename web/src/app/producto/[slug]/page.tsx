import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CircleCheck, CreditCard, Info, Sparkles, Store, Truck } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { AddToCart } from "@/components/product/AddToCart";
import { ProductGrid } from "@/components/product/ProductGrid";
import { ProductPhoto } from "@/components/product/ProductPhoto";
import { Breadcrumbs, SectionHeading } from "@/components/ui/Section";
import { payments } from "@/config/store";
import { getCategory, getProductBySlug, getProducts, getRelatedProducts, getStore } from "@/lib/catalog";
import { formatARS, formatPoints } from "@/lib/format";
import { discountPercent, getBrand, installmentValue, largeImage, photoNote, pointsFor, pricePerKg } from "@/lib/product";
import { speciesLabels } from "@/lib/species";
import type { Product } from "@/lib/types";
import { productQuestion, whatsappLink } from "@/lib/whatsapp";

// Un producto que se agrega a la planilla después de publicar el sitio todavía no tiene su página armada.
// Con esto, el primer cliente que entra espera a que se arme, en vez de ver "Producto no encontrado".
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: PageProps<"/producto/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Producto no encontrado" };
  const store = await getStore();
  return { title: product.name, description: product.description || `Comprá ${product.name} en ${store.name}.` };
}

export default async function ProductPage({ params }: PageProps<"/producto/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    await keepNotFoundBriefly();
    notFound();
  }

  const store = await getStore();
  const brand = getBrand(product.brand);
  const category = getCategory(product.category);
  const related = await getRelatedProducts(product);
  // Un producto para perros y gatos se muestra dentro de la primera (Perros).
  const species = product.species[0];
  const discount = discountPercent(product);
  const perKg = pricePerKg(product);
  const installment = installmentValue(product.price, store.installments);
  const note = photoNote(product);
  const perks = [
    store.shipping.freeFrom !== null
      ? { icon: Truck, title: "Envío gratis", text: `Desde ${formatARS(store.shipping.freeFrom)}` }
      : { icon: Truck, title: "Envío a domicilio", text: "Con compra mínima" },
    { icon: Store, title: "Retiro en el local", text: "Sin cargo" },
    store.installments
      ? { icon: CreditCard, title: "Cuotas sin interés", text: "Con tarjeta de crédito" }
      : { icon: CreditCard, title: "Medios de pago", text: payments.summary },
  ];

  return (
    <div className="container-page pt-6">
      <Breadcrumbs
        items={[
          { label: speciesLabels[species], href: `/${species}` },
          { label: category?.name ?? "Productos", href: `/${species}/${product.category}` },
          { label: product.name },
        ]}
      />

      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-white shadow-sm ring-1 ring-black/5">
            <ProductPhoto
              src={largeImage(product)}
              alt={product.illustrativePhoto ? `Foto ilustrativa de ${product.name}` : product.name}
              preload
              sizes="(min-width: 1280px) 600px, (min-width: 1024px) 50vw, 100vw"
              className={product.illustrativePhoto ? "object-cover" : "object-contain p-8"}
            />
            {discount > 0 && (
              <span className="absolute left-5 top-5 rounded-full bg-coral-500 px-3.5 py-1.5 text-sm font-extrabold text-white shadow">
                -{discount}% OFF
              </span>
            )}
          </div>
          {note && <p className="mt-3 px-1 text-sm text-gray-500">{note}</p>}
          {product.imageCredit && <p className="mt-2 text-xs text-gray-400">Foto: {product.imageCredit}</p>}
        </div>

        <div>
          {brand && (
            <Link href={`/marcas/${brand.slug}`} className="text-sm font-extrabold uppercase tracking-wider text-brand-600 hover:text-brand-800">
              {brand.name}
            </Link>
          )}
          <h1 className="mt-2 text-3xl font-semibold leading-tight sm:text-4xl">{product.name}</h1>
          <p className="mt-2 text-sm text-gray-500">Código: {product.sku}</p>

          <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5">
            {product.listPrice && <p className="text-lg text-gray-400 line-through">{formatARS(product.listPrice)}</p>}
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-display text-5xl font-semibold text-brand-700">{formatARS(product.price)}</span>
              {product.listPrice && discount > 0 && (
                <span className="rounded-full bg-coral-100 px-3 py-1 text-sm font-extrabold text-coral-600">
                  Ahorrás {formatARS(product.listPrice - product.price)}
                </span>
              )}
            </div>
            <p className="mt-2 text-sm text-gray-600">
              {perKg !== null && <span className="font-semibold">{formatARS(perKg)} el kg</span>}
              {perKg !== null && installment !== null && " · "}
              {installment !== null && store.installments && (
                <span>
                  {store.installments.count} cuotas sin interés de {formatARS(installment)}
                </span>
              )}
            </p>

            <StockStatus product={product} />

            {store.onlineShop ? (
              <>
                <p className="mt-4 flex items-center gap-2 rounded-xl bg-mango-100 px-4 py-2.5 text-sm font-bold text-mango-700">
                  <Sparkles className="size-4 shrink-0" aria-hidden="true" />
                  Con este producto sumás {formatPoints(pointsFor(product.price, store.points))}
                </p>
                <div className="mt-5">
                  <AddToCart product={product} />
                </div>
                <a
                  href={whatsappLink(store.whatsapp, productQuestion(store.name, product))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex items-center justify-center gap-2 rounded-2xl border-2 border-whatsapp py-3 font-extrabold text-ink transition hover:bg-whatsapp/10"
                >
                  <WhatsAppIcon className="size-5 text-whatsapp-dark" /> Consultar por WhatsApp
                </a>
              </>
            ) : (
              // Sin compras en la página, consultar por WhatsApp es el botón principal.
              <>
                <a
                  href={whatsappLink(store.whatsapp, productQuestion(store.name, product))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 flex h-12 items-center justify-center gap-2 rounded-2xl bg-whatsapp text-base font-extrabold text-ink transition hover:bg-whatsapp-dark active:scale-[0.99]"
                >
                  <WhatsAppIcon className="size-5" /> Consultar por WhatsApp
                </a>
                <p className="mt-2 text-center text-sm text-gray-500">Te respondemos por stock, envíos y formas de pago.</p>
              </>
            )}
          </div>

          <ul className="mt-6 grid gap-3 sm:grid-cols-3">
            {perks.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-black/5">
                <Icon className="size-5 shrink-0 text-brand-600" aria-hidden="true" />
                <span className="text-sm leading-tight">
                  <span className="block font-extrabold">{title}</span>
                  <span className="text-gray-500">{text}</span>
                </span>
              </li>
            ))}
          </ul>

          {product.description && (
            <div className="mt-8">
              <h2 className="text-xl font-semibold">Descripción</h2>
              <p className="mt-2 leading-relaxed text-gray-700">{product.description}</p>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <SectionHeading title="También te puede interesar" />
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}

/**
 * "Producto no encontrado" se guarda como mucho 5 minutos (las demás páginas, hasta una semana). Si no, al volver
 * a publicar un producto que estaba oculto, el primer cliente que entra lo seguiría viendo como no encontrado.
 */
async function keepNotFoundBriefly() {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });
}

/** Sin dato de stock en la planilla no se dice nada: el producto está disponible. */
function StockStatus({ product: { stock } }: { product: Pick<Product, "stock"> }) {
  if (stock === undefined) return null;
  if (stock <= 0) {
    return (
      <p className="mt-4 flex items-center gap-2 text-sm font-bold text-gray-500">
        <Info className="size-4" aria-hidden="true" /> Sin stock. Consultanos por WhatsApp cuándo vuelve a entrar.
      </p>
    );
  }
  if (stock <= 5) {
    return (
      <p className="mt-4 flex items-center gap-2 text-sm font-bold text-coral-600">
        <Info className="size-4" aria-hidden="true" /> {stock === 1 ? "¡Queda solo 1 unidad!" : `¡Quedan solo ${stock} unidades!`}
      </p>
    );
  }
  return (
    <p className="mt-4 flex items-center gap-2 text-sm font-bold text-brand-700">
      <CircleCheck className="size-4" aria-hidden="true" /> En stock, listo para enviar o retirar
    </p>
  );
}
