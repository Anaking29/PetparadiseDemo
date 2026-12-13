import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SpeciesPage } from "@/components/catalog/SpeciesPage";
import { categoriesFor, getCategory } from "@/lib/catalog";
import { categoryTitle } from "@/lib/species";

export async function generateStaticParams() {
  return categoriesFor("otras-mascotas").map((category) => ({ categoria: category.slug }));
}

export async function generateMetadata({ params }: PageProps<"/otras-mascotas/[categoria]">): Promise<Metadata> {
  const { categoria } = await params;
  const category = getCategory(categoria);
  return { title: category ? categoryTitle(category, "otras-mascotas") : "Otras mascotas" };
}

export default async function OtrasMascotasCategoriaPage({ params }: PageProps<"/otras-mascotas/[categoria]">) {
  const { categoria } = await params;
  const category = getCategory(categoria);
  if (!category || !category.species.includes("otras-mascotas")) notFound();
  return <SpeciesPage species="otras-mascotas" categorySlug={category.slug} />;
}
