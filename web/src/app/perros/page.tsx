import type { Metadata } from "next";
import { SpeciesPage } from "@/components/catalog/SpeciesPage";

export const metadata: Metadata = {
  title: "Perros",
  description: "Alimento balanceado, snacks, juguetes y accesorios para perros.",
};

export default function PerrosPage() {
  return <SpeciesPage species="perros" />;
}
