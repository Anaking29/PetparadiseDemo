import { SpeciesPage, speciesMetadata } from "@/components/catalog/SpeciesPage";

export function generateMetadata() {
  return speciesMetadata({ species: "perros" });
}

export default function PerrosPage() {
  return <SpeciesPage species="perros" />;
}
