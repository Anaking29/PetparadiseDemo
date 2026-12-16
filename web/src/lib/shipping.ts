// Los textos de los envíos. Los datos salen de la pestaña "Datos del local" de la planilla.
import { formatARS } from "./format";
import type { StoreSettings } from "./types";

type Shipping = StoreSettings["shipping"];

/** "con compra mínima de $10.000", "con compra mínima" (si no se dice cuánto) o null si no hay. */
function minimumText({ minimum }: Shipping) {
  if (minimum === false) return null;
  return minimum === true ? "con compra mínima" : `con compra mínima de ${formatARS(minimum)}`;
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Para la franja de arriba de todo. */
export function shippingHeadline({ freeFrom }: Shipping) {
  if (freeFrom === null) return "Envíos a domicilio";
  return freeFrom === 0 ? "Envío gratis en nuestra zona" : `Envío gratis desde ${formatARS(freeFrom)}`;
}

/** Para el inicio y las fichas de los productos. */
export function shippingSummary(shipping: Shipping) {
  const { freeFrom, zone } = shipping;
  const minimum = minimumText(shipping);
  if (freeFrom === null) return { title: "Envío a domicilio", text: capitalize(minimum ?? zone) };
  if (freeFrom > 0) return { title: "Envío gratis", text: `En compras desde ${formatARS(freeFrom)}` };
  return { title: "Envío gratis", text: capitalize([zone, minimum].filter(Boolean).join(", ")) };
}

/** La explicación completa, para Contacto. */
export function shippingDetails(shipping: Shipping) {
  const { freeFrom, zone } = shipping;
  const minimum = minimumText(shipping);
  const where = [zone, minimum].filter(Boolean).join(", ");
  if (freeFrom === null) {
    return `Hacemos envíos ${where}. Escribinos y te confirmamos ${shipping.minimum === true ? "el mínimo y el costo" : "el costo"}.`;
  }
  if (freeFrom > 0) {
    return `Gratis en compras desde ${formatARS(freeFrom)} ${zone}. Para compras menores, el costo depende de la zona y te lo confirmamos antes de pagar.`;
  }
  return `Hacemos envíos sin cargo ${where}. Si estás un poco más lejos, escribinos igual y vemos si podemos llegar.`;
}

/** Lo que sale el envío de una compra, para el carrito. */
export function shippingCost(amount: number, { freeFrom }: Shipping) {
  if (freeFrom === 0) return "Gratis en nuestra zona";
  return freeFrom !== null && amount >= freeFrom ? "Gratis" : "A coordinar";
}
