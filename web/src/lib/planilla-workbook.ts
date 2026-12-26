// Junta las pestañas de la planilla: Productos, Datos del local y Banners.
// Solo la de productos es obligatoria. Las otras, si faltan o no tienen nada para publicar,
// usan los datos de ejemplo: así una planilla que solo tiene los productos sigue andando.
// No lee archivos: recibe las hojas ya leídas (del Excel del proyecto o de la planilla de Google).
import { storeDefaults } from "@/config/store";
import { defaultBannersFor } from "@/data/banners";
import { normalizeText } from "./format";
import { parseCatalogRows, type SheetRow } from "./planilla";
import { parseBannerRows } from "./planilla-banners";
import { parseStoreRows } from "./planilla-local";
import { isOnSale } from "./product";
import { isOffLink } from "./shop";
import type { Banner, Product, StoreSettings } from "./types";

export type Sheet = { sheet: string; data: SheetRow[] };

export type PlanillaData = {
  products: Product[];
  /** Solo para el servidor: los códigos de las fotos de Google Drive (ver planilla.ts). */
  drivePhotos: Record<string, string>;
  store: StoreSettings;
  banners: Banner[];
  /** Problemas puntuales, con la pestaña y la fila: esa fila no se publica, o se publica sin el dato con problemas. */
  warnings: string[];
  summary: {
    published: number;
    hidden: number;
    withoutPhoto: number;
    /** Pestañas que la planilla no tiene: para eso se usan los datos de ejemplo. */
    missingTabs: string[];
  };
};

// Cómo se puede llamar cada pestaña (sin tildes y en minúscula).
const TAB_NAMES = {
  store: ["datos del local", "datos", "local", "datos de la tienda"],
  banners: ["banners", "banner", "carrusel"],
};
// Las que no son de productos. Premios quedó de cuando los puntos estaban en esta planilla: ahora tienen la suya.
const HELP_TABS = ["como usar", "listas", "ayuda", "instrucciones", "premios"];

/** points: si los puntos están prendidos. Si no, los banners que llevan ahí no se muestran. */
export function parsePlanilla(
  sheets: Sheet[],
  options: { photoFiles: string[]; points: boolean; today?: string },
): PlanillaData {
  const byName = (names: string[]) => sheets.find((sheet) => names.includes(normalizeText(sheet.sheet)));
  const storeSheet = byName(TAB_NAMES.store);
  const bannerSheet = byName(TAB_NAMES.banners);
  // Los productos van en la pestaña "Productos". Si ninguna se llama así (por ejemplo, "Hoja1"),
  // se usa la primera que no sea de las otras.
  const otherSheets = [storeSheet, bannerSheet];
  const productSheet =
    byName(["productos"]) ??
    sheets.find((sheet) => !otherSheets.includes(sheet) && !HELP_TABS.includes(normalizeText(sheet.sheet)));
  if (!productSheet) throw new Error("La planilla no tiene una pestaña de productos.");

  const warnings: string[] = [];
  const addWarnings = (tab: string, list: string[]) => {
    for (const warning of list) warnings.push(`${tab}, ${warning.charAt(0).toLowerCase()}${warning.slice(1)}`);
  };

  const catalog = parseCatalogRows(productSheet.data, options);
  addWarnings(productSheet.sheet, catalog.warnings);

  let store = storeDefaults;
  if (storeSheet) {
    const result = parseStoreRows(storeSheet.data, storeDefaults);
    store = result.store;
    addWarnings(storeSheet.sheet, result.warnings);
  }

  // Los banners que llevan a las promos se muestran solo mientras hay alguna: sin promos llevarían a una página vacía.
  // Así el de la planilla aparece y desaparece solo, con las fechas de las promos.
  const hasPromos = catalog.products.some(isOnSale);
  const withoutEmptyPromos = (list: Banner[]) => (hasPromos ? list : list.filter((banner) => banner.cta?.href !== "/promociones"));

  let banners: Banner[] = [];
  if (bannerSheet) {
    const result = parseBannerRows(bannerSheet.data, catalog.brands);
    banners = withoutEmptyPromos(result.banners);
    addWarnings(bannerSheet.sheet, result.warnings);
    // Los banners que llevan al carrito o a los puntos vuelven solos cuando se prende esa parte.
    const parts = { onlineShop: store.onlineShop, points: options.points };
    banners = banners.filter((banner) => !(banner.cta && isOffLink(banner.cta.href, parts)));
    if (banners.length === 0) warnings.push(`${bannerSheet.sheet}: no hay ningún banner para publicar, así que se muestran los de ejemplo.`);
  }
  if (banners.length === 0) banners = withoutEmptyPromos(defaultBannersFor(options.points));

  const missingTabs = [storeSheet ? null : "Datos del local", bannerSheet ? null : "Banners"].filter(
    (tab): tab is string => tab !== null,
  );

  return {
    products: catalog.products,
    drivePhotos: catalog.drivePhotos,
    store,
    banners,
    warnings,
    summary: { ...catalog.summary, missingTabs },
  };
}
