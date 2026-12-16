import type { Brand } from "@/lib/types";

// Las marcas del local (de su Excel, 2026-12-10), con su color. No hace falta sumar acá las nuevas: cuando la
// planilla trae una que no está, la página la agrega sola, con el nombre como está en la columna Marca.
// La página muestra solo las que tienen productos publicados.
// Hasta tener los logos oficiales (los dan las marcas o distribuidores), se muestra el nombre con su color.
export const brands: Brand[] = [
  { slug: "4-huellas", name: "4 Huellas", color: "#e65100" },
  { slug: "absorsol", name: "Absorsol", color: "#0277bd" },
  { slug: "advance", name: "Advance", color: "#004d40" },
  { slug: "bedywood", name: "Bedywood", color: "#6d4c41" },
  { slug: "biopet", name: "Biopet", color: "#558b2f" },
  { slug: "cat-chow", name: "Cat Chow", color: "#ad1457" },
  { slug: "catpro", name: "CatPro", color: "#6a1b9a" },
  { slug: "dog-chow", name: "Dog Chow", color: "#c62828" },
  { slug: "dog-selection", name: "Dog Selection", color: "#1b5e20" },
  { slug: "dogpro", name: "DogPro", color: "#1565c0" },
  { slug: "dogui", name: "Dogui", color: "#d32f2f" },
  { slug: "eukanuba", name: "Eukanuba", color: "#212121" },
  { slug: "excellent", name: "Excellent", color: "#b71c1c" },
  { slug: "felix", name: "Felix", color: "#1e3f94" },
  { slug: "gati", name: "Gati", color: "#d81b60" },
  { slug: "ibis", name: "Ibis", color: "#0d47a1" },
  { slug: "infinity", name: "Infinity", color: "#4527a0" },
  { slug: "limp-cat", name: "Limp Cat", color: "#00796b" },
  { slug: "lumpy", name: "Lumpy", color: "#8d6e63" },
  { slug: "maintenance", name: "Maintenance", color: "#455a64" },
  { slug: "matute", name: "Matute", color: "#4e342e" },
  { slug: "minecat", name: "Minecat", color: "#7b1fa2" },
  { slug: "nutricentro", name: "Nutricentro", color: "#33691e" },
  { slug: "old-prince", name: "Old Prince", color: "#2e7d32" },
  { slug: "optimus", name: "Optimus", color: "#1565c0" },
  { slug: "pedigree", name: "Pedigree", color: "#b88700" },
  { slug: "pet-deli", name: "Pet Deli", color: "#c2185b" },
  { slug: "power", name: "Power", color: "#e65100" },
  { slug: "pro-plan", name: "Pro Plan", color: "#1d2d50" },
  { slug: "raza", name: "Raza", color: "#00897b" },
  { slug: "royal-canin", name: "Royal Canin", color: "#c8102e" },
  { slug: "sanicat", name: "Sanicat", color: "#00838f" },
  { slug: "simparica", name: "Simparica", color: "#6a1b9a" },
  { slug: "the-best", name: "The Best", color: "#283593" },
  { slug: "unik", name: "Unik", color: "#00695c" },
  { slug: "virupack", name: "Virupack", color: "#795548" },
  { slug: "vitalcan-balanced", name: "Vitalcan Balanced", color: "#5d4037" },
  { slug: "vitalcan-belcan", name: "Vitalcan Belcan", color: "#2e7d32" },
  { slug: "vitalcan-belcat", name: "Vitalcan Belcat", color: "#ad1457" },
  { slug: "vitalcan-complete", name: "Vitalcan Complete", color: "#00838f" },
  // El slug quedó del primer catálogo de la página (/marcas/nutrique).
  { slug: "nutrique", name: "Vitalcan Nutrique", color: "#1f3a68" },
  { slug: "vitalcan-premium", name: "Vitalcan Premium", color: "#283593" },
  { slug: "voraz", name: "Voraz", color: "#bf360c" },
  { slug: "whiskas", name: "Whiskas", color: "#6a2c8c" },
];

/** El color de una marca. Las que no están en la lista usan uno de los de la lista, siempre el mismo. */
export function brandColor(slug: string) {
  const known = brands.find((brand) => brand.slug === slug);
  if (known) return known.color;
  const sum = [...slug].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return brands[sum % brands.length].color;
}
