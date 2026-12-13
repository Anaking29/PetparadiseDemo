import type { Category } from "@/lib/types";
import { photos } from "./images";

export const categories: Category[] = [
  {
    slug: "alimento-seco",
    name: "Alimento seco",
    description: "Las mejores marcas de alimento balanceado, en todos los tamaños.",
    species: ["perros", "gatos"],
    image: { perros: photos.catDogFood, gatos: photos.catCatFood },
    imagePosition: { perros: "center 55%", gatos: "center 95%" },
  },
  {
    slug: "alimento-humedo",
    name: "Alimento húmedo",
    description: "Pouches y latas para sumar sabor e hidratación.",
    species: ["perros", "gatos"],
    image: { perros: photos.catDogWet, gatos: photos.catCatWet },
    imagePosition: { perros: "center 22%", gatos: "center 40%" },
  },
  {
    slug: "snacks",
    name: "Snacks y premios",
    description: "Premios para entrenar, mimar o simplemente decir te quiero.",
    species: ["perros", "gatos"],
    image: { perros: photos.catDogSnacks, gatos: photos.catCatSnacks },
    imagePosition: { gatos: "center 6%" },
  },
  {
    slug: "juguetes",
    name: "Juguetes",
    description: "Para morder, perseguir y jugar todo el día.",
    species: ["perros", "gatos"],
    image: { perros: photos.catDogToys, gatos: photos.catCatToys },
  },
  {
    slug: "accesorios",
    name: "Accesorios",
    description: {
      perros: "Correas, arneses, camas y más.",
      gatos: "Camas, colchonetas y más.",
    },
    species: ["perros", "gatos"],
    image: { perros: photos.catDogAccessories, gatos: photos.catCatAccessories },
  },
  {
    slug: "sanitarios",
    name: "Piedras sanitarias",
    description: "Piedras de varias marcas y tamaños para la higiene de tu gato.",
    species: ["gatos"],
    image: { gatos: photos.catLitter },
  },
  // Las que no tienen foto propia usan la de su sección (SpeciesPage).
  {
    slug: "antiparasitarios",
    name: "Antiparasitarios",
    description: "Para protegerlo de pulgas, garrapatas y otros parásitos.",
    species: ["perros", "gatos"],
    image: {},
  },
  // Otras mascotas: una categoría por animal.
  {
    slug: "aves",
    name: "Aves",
    description: "Alpiste, mijo, girasol y mezclas de semillas para canarios y cardenales.",
    species: ["otras-mascotas"],
    image: {},
  },
  {
    slug: "conejos-y-roedores",
    name: "Conejos y roedores",
    description: "Alimento para conejos, y viruta y pellets de madera para la jaula.",
    species: ["otras-mascotas"],
    image: {},
  },
  {
    slug: "granja",
    name: "Animales de granja",
    description: "Alimento para gallinas y otros animales de granja.",
    species: ["otras-mascotas"],
    image: {},
  },
];
