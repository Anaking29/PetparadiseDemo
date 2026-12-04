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
    description: "Correas, arneses, camas, rascadores y más.",
    species: ["perros", "gatos"],
    image: { perros: photos.catDogAccessories, gatos: photos.catCatAccessories },
  },
  {
    slug: "sanitarios",
    name: "Piedras sanitarias",
    description: "Piedras, bandejas y todo para la higiene de tu gato.",
    species: ["gatos"],
    image: { gatos: photos.catLitter },
  },
];
