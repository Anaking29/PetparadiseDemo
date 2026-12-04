import { brands } from "@/data/brands";
import { categoriesFor } from "./catalog";

export type NavLink = { name: string; href: string; slug: string };

export type NavData = {
  perros: NavLink[];
  gatos: NavLink[];
  marcas: NavLink[];
};

export const navData: NavData = {
  perros: categoriesFor("perros").map((c) => ({ name: c.name, href: `/perros/${c.slug}`, slug: c.slug })),
  gatos: categoriesFor("gatos").map((c) => ({ name: c.name, href: `/gatos/${c.slug}`, slug: c.slug })),
  marcas: brands.map((b) => ({ name: b.name, href: `/marcas/${b.slug}`, slug: b.slug })),
};
