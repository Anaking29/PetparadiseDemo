import type { Metadata } from "next";
import { SpeciesPage } from "@/components/catalog/SpeciesPage";

export const metadata: Metadata = {
  title: "Otras mascotas",
  description: "Semillas para aves, alimento para conejos, viruta para roedores y productos para animales de granja.",
};

export default function OtrasMascotasPage() {
  return <SpeciesPage species="otras-mascotas" />;
}
