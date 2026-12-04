import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SpeciesPage } from "@/components/catalog/SpeciesPage";
import { categoriesFor, getCategory } from "@/lib/catalog";

export async function generateStaticParams() {
  return categoriesFor("gatos").map((category) => ({ categoria: category.slug }));
}

export async function generateMetadata({ params }: PageProps<"/gatos/[categoria]">): Promise<Metadata> {
  const { categoria } = await params;
  const category = getCategory(categoria);
  return { title: category ? `${category.name} para gatos` : "Gatos" };
}

export default async function GatosCategoriaPage({ params }: PageProps<"/gatos/[categoria]">) {
  const { categoria } = await params;
  const category = getCategory(categoria);
  if (!category || !category.species.includes("gatos")) notFound();
  return <SpeciesPage species="gatos" categorySlug={category.slug} />;
}
