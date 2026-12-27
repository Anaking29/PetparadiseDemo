import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SpeciesPage, speciesMetadata } from "@/components/catalog/SpeciesPage";
import { categoriesFor, getCategory } from "@/lib/catalog";

export async function generateStaticParams() {
  return categoriesFor("otras-mascotas").map((category) => ({ categoria: category.slug }));
}

export async function generateMetadata({ params }: PageProps<"/otras-mascotas/[categoria]">): Promise<Metadata> {
  const { categoria } = await params;
  return speciesMetadata({ species: "otras-mascotas", categorySlug: categoria });
}

export default async function OtrasMascotasCategoriaPage({ params }: PageProps<"/otras-mascotas/[categoria]">) {
  const { categoria } = await params;
  const category = getCategory(categoria);
  if (!category || !category.species.includes("otras-mascotas")) notFound();
  return <SpeciesPage species="otras-mascotas" categorySlug={category.slug} />;
}
