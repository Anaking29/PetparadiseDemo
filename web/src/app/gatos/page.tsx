import { SpeciesPage, speciesMetadata } from "@/components/catalog/SpeciesPage";

export function generateMetadata() {
  return speciesMetadata({ species: "gatos" });
}

export default function GatosPage() {
  return <SpeciesPage species="gatos" />;
}
