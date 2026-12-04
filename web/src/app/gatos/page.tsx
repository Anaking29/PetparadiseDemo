import type { Metadata } from "next";
import { SpeciesPage } from "@/components/catalog/SpeciesPage";

export const metadata: Metadata = {
  title: "Gatos",
  description: "Alimento balanceado, snacks, piedras sanitarias y accesorios para gatos.",
};

export default function GatosPage() {
  return <SpeciesPage species="gatos" />;
}
