import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SpeciesPage, speciesMetadata } from "@/components/catalog/SpeciesPage";
import { categoriesFor, getCategory } from "@/lib/catalog";

export async function generateStaticParams() {
  return categoriesFor("perros").map((category) => ({ categoria: category.slug }));
}

export async function generateMetadata({ params }: PageProps<"/perros/[categoria]">): Promise<Metadata> {
  const { categoria } = await params;
  return speciesMetadata({ species: "perros", categorySlug: categoria });
}

export default async function PerrosCategoriaPage({ params }: PageProps<"/perros/[categoria]">) {
  const { categoria } = await params;
  const category = getCategory(categoria);
  if (!category || !category.species.includes("perros")) notFound();
  return <SpeciesPage species="perros" categorySlug={category.slug} />;
}
