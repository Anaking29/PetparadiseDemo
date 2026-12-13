// Las secciones por mascota: Perros, Gatos y Otras mascotas (aves, conejos, roedores y granja).
// Se puede usar en el servidor y en el navegador.
import type { Category, Species } from "./types";

/** En el orden de los menús. */
export const allSpecies: Species[] = ["perros", "gatos", "otras-mascotas"];

export const speciesLabels: Record<Species, string> = {
  perros: "Perros",
  gatos: "Gatos",
  "otras-mascotas": "Otras mascotas",
};

/** Título de la página de una categoría: "Alimento seco para perros", "Productos para aves". */
export function categoryTitle(category: Category, species: Species) {
  return species === "otras-mascotas"
    ? `Productos para ${category.name.toLowerCase()}`
    : `${category.name} para ${speciesLabels[species].toLowerCase()}`;
}

/** Texto de la página de una categoría, que puede ser distinto en cada sección (para gatos no hay correas). */
export function categoryDescription({ description }: Category, species: Species) {
  return typeof description === "string" ? description : description[species];
}
