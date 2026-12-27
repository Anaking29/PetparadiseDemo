import { SpeciesPage, speciesMetadata } from "@/components/catalog/SpeciesPage";

export function generateMetadata() {
  return speciesMetadata({ species: "otras-mascotas" });
}

export default function OtrasMascotasPage() {
  return <SpeciesPage species="otras-mascotas" />;
}
