// Lee la pestaña "Datos del local": una fila por dato, con el nombre del dato en una columna
// y el valor en la de al lado (Dato | Valor). Lo que falte o esté mal escrito se completa
// con los datos de ejemplo de config/store.ts, así la página nunca queda sin WhatsApp o sin dirección.
// El email, el Facebook, el envío gratis, las cuotas y la Data Fiscal, en cambio, no se muestran si están mal escritos.
import { clean, findHeader, isBlankRow, MIN_AMOUNT, parseAmount, parseYesNo, text, type SheetRow } from "./planilla";
import type { StoreSettings } from "./types";

type Key =
  | "name"
  | "website"
  | "onlineShop"
  | "whatsapp"
  | "whatsappMessage"
  | "phone"
  | "email"
  | "address"
  | "hours"
  | "instagram"
  | "facebook"
  | "freeShippingFrom"
  | "shippingZone"
  | "shippingMinimum"
  | "installments"
  | "dataFiscal";

// Cómo se puede llamar cada dato en la planilla (sin tildes y en minúscula).
const KEY_NAMES: Record<Key, string[]> = {
  name: ["nombre del local", "nombre", "nombre de la tienda", "local"],
  website: ["pagina web", "sitio web", "web", "pagina", "direccion de la pagina", "direccion web", "dominio"],
  onlineShop: [
    "compras en la pagina",
    "compras por la pagina",
    "comprar en la pagina",
    "compras online",
    "ventas online",
    "venta online",
    "tienda online",
    "carrito",
    "carrito de compras",
  ],
  whatsapp: ["whatsapp", "numero de whatsapp", "whatsapp del local", "celular"],
  whatsappMessage: ["mensaje de whatsapp", "mensaje", "mensaje del whatsapp"],
  phone: ["telefono", "tel", "telefono del local"],
  email: ["email", "mail", "e-mail", "correo", "correo electronico"],
  address: ["direccion", "direccion del local"],
  hours: ["horarios", "horario", "horario de atencion", "horarios de atencion"],
  instagram: ["instagram"],
  facebook: ["facebook"],
  freeShippingFrom: ["envio gratis desde", "envio gratis", "envios gratis desde"],
  shippingZone: ["zona de envio", "zona de envios", "zonas de envio", "zona"],
  shippingMinimum: ["compra minima para envios", "compra minima para envio", "compra minima", "minimo para envios", "pedido minimo"],
  installments: ["cuotas sin interes", "cuotas"],
  dataFiscal: ["data fiscal", "datos fiscales", "formulario 960", "qr de arca", "qr de afip"],
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// El enlace del código que da ARCA para el sitio: <a href="http://qr.afip.gob.ar/?qr=..."><img ...></a>.
const DATA_FISCAL = /https?:\/\/(?:[\w-]+\.)*(?:arca|afip)\.gob\.ar\/[^\s"'<>]*qr=[^\s"'<>]+/i;

function findKey(label: string): Key | null {
  const name = clean(label.replace(/\(.*?\)/g, ""));
  return (Object.keys(KEY_NAMES) as Key[]).find((key) => KEY_NAMES[key].includes(name)) ?? null;
}

/**
 * Pasa un celular argentino al formato de WhatsApp: 549 + código de área + número.
 * Acepta "11 2345-6789", "011 2345-6789", "+54 9 11 2345-6789" o "+54 11 2345-6789".
 * Devuelve null si no tiene 10 cifras entre código de área y número (por ejemplo, si tiene el 15).
 */
export function parseWhatsApp(raw: string): string | null {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("549") && digits.length === 13) return digits;
  if (digits.startsWith("54") && digits.length === 12) return `549${digits.slice(2)}`;
  if (digits.startsWith("0")) digits = digits.slice(1);
  if (digits.length === 10 && !digits.startsWith("15")) return `549${digits}`;
  return null;
}

/** Acepta el usuario ("@petparadise" o "petparadise") o el enlace completo. Un guion solo ("-") es una celda sin dato. */
function socialUrl(raw: string, site: "instagram.com" | "facebook.com"): string | null {
  if (/^https?:\/\/\S+$/i.test(raw)) return raw;
  if (/^(www\.)?(instagram|facebook)\.com\/\S+$/i.test(raw)) return `https://${raw}`;
  const user = raw.replace(/^@/, "");
  return /^\w[\w.-]*$/.test(user) ? `https://${site}/${user}` : null;
}

/**
 * "www.local.com.ar" o "http://www.local.com.ar/" → "https://www.local.com.ar". null si es otra cosa, por ejemplo un
 * mail o el enlace de una red social: con una dirección equivocada, Google dejaría de mostrar la página.
 */
function websiteUrl(raw: string): string | null {
  try {
    const { hostname, href } = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    return /\.[a-z]{2,}$/.test(hostname) && /^https?:\/\/[^/:@]+\/$/.test(href) ? `https://${hostname}` : null;
  } catch {
    return null;
  }
}

export function parseStoreRows(rows: SheetRow[], defaults: StoreSettings): { store: StoreSettings; warnings: string[] } {
  const header = findHeader(
    rows,
    { key: ["dato", "datos", "que dato"], value: ["valor", "completar", "dato del local"] },
    (columns) => columns.key !== undefined && columns.value !== undefined,
  );
  // Sin títulos, se toma la primera columna como el nombre del dato y la segunda como el valor.
  const keyColumn = header?.columns.key ?? 0;
  const valueColumn = header?.columns.value ?? 1;
  const firstRow = header ? header.headerIndex + 1 : 0;

  const store = structuredClone(defaults);
  const warnings: string[] = [];
  const used = new Set<Key>();
  const hours: string[] = [];

  rows.slice(firstRow).forEach((row, offset) => {
    if (isBlankRow(row)) return;
    const rowNumber = firstRow + offset + 1; // Número de fila como lo muestra Excel.
    const label = text(row[keyColumn]);
    const cell = row[valueColumn];
    const value = text(cell);
    // Un dato sin completar se deja como está en los datos de ejemplo.
    if (!label || !value) return;

    const where = `Fila ${rowNumber} (${label})`;
    const key = findKey(label);
    if (!key) {
      warnings.push(`${where}: no conozco ese dato, así que no se usa.`);
      return;
    }
    if (key !== "hours" && used.has(key)) {
      warnings.push(`${where}: el dato está repetido, así que se usa el de más arriba.`);
      return;
    }
    used.add(key);
    const keepDefault = (problem: string) => warnings.push(`${where}: ${problem}, así que se usa el de ejemplo.`);
    const hide = (problem: string) => warnings.push(`${where}: ${problem}, así que no se muestra.`);

    switch (key) {
      case "name":
        store.name = value;
        break;
      case "website": {
        const url = websiteUrl(value);
        if (url) store.website = url;
        else keepDefault(`"${value}" no es la dirección de una página (por ejemplo www.local.com.ar)`);
        break;
      }
      case "onlineShop": {
        const enabled = parseYesNo(cell);
        if (enabled === null) keepDefault(`"${value}" tiene que ser Sí o No`);
        else store.onlineShop = enabled;
        break;
      }
      case "whatsapp": {
        const number = parseWhatsApp(value);
        if (number) store.whatsapp.number = number;
        else keepDefault(`"${value}" no es un celular con código de área (sin el 0 y sin el 15, por ejemplo 11 2345-6789)`);
        break;
      }
      case "whatsappMessage":
        store.whatsapp.defaultMessage = value;
        break;
      case "phone":
        if (value.replace(/\D/g, "").length >= 6) store.contact.phone = value;
        else keepDefault(`"${value}" no parece un teléfono`);
        break;
      case "email":
        // Mejor ninguno que uno equivocado: los mensajes no le llegarían al local. Con No, tampoco se muestra.
        store.contact.email = EMAIL.test(value) ? value : null;
        if (!store.contact.email && parseYesNo(cell) !== false) hide(`"${value}" no parece un email`);
        break;
      case "address":
        store.contact.address = value;
        store.contact.mapsQuery = value;
        break;
      case "hours":
        // Un horario por fila, o varios en la misma celda separados por renglones.
        hours.push(...value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean));
        break;
      case "instagram": {
        const url = socialUrl(value, "instagram.com");
        if (url) store.contact.instagram = url;
        else keepDefault(`"${value}" no es un usuario ni un enlace`);
        break;
      }
      case "facebook": {
        // "No" quiere decir que no tienen, no que el usuario se llame así.
        const none = parseYesNo(cell) === false;
        store.contact.facebook = none ? null : socialUrl(value, "facebook.com");
        if (!none && !store.contact.facebook) hide(`"${value}" no es un usuario ni un enlace`);
        break;
      }
      case "freeShippingFrom": {
        // Sí (o Siempre): gratis en toda la zona, sin importar el monto. No: se cobra.
        const always = clean(value) === "siempre" ? true : parseYesNo(cell);
        if (always !== null) {
          store.shipping.freeFrom = always ? 0 : null;
          break;
        }
        const amount = parseAmount(cell);
        if (amount === null || amount < MIN_AMOUNT) {
          // Es una promesa a los clientes: si no se entiende, no se muestra.
          store.shipping.freeFrom = null;
          warnings.push(`${where}: "${value}" no es un monto (va sin puntos ni comas, por ejemplo 35000), así que no se muestra el envío gratis.`);
        } else {
          store.shipping.freeFrom = Math.round(amount);
        }
        break;
      }
      case "shippingZone":
        store.shipping.zone = value;
        break;
      case "shippingMinimum": {
        const yesNo = parseYesNo(cell);
        const amount = parseAmount(cell);
        if (yesNo !== null) store.shipping.minimum = yesNo;
        else if (amount !== null && amount >= MIN_AMOUNT) store.shipping.minimum = Math.round(amount);
        else keepDefault(`"${value}" tiene que ser un monto sin puntos ni comas (por ejemplo 10000), Sí o No`);
        break;
      }
      case "installments": {
        if (parseYesNo(cell) === false) {
          store.installments = null;
          break;
        }
        const count = parseAmount(cell);
        if (count === null || !Number.isInteger(count) || count < 1 || count > 24) {
          store.installments = null;
          warnings.push(`${where}: "${value}" no es una cantidad de cuotas, así que no se muestran.`);
        } else {
          store.installments = count === 1 ? null : { count };
        }
        break;
      }
      case "dataFiscal":
        // Sirve pegar el código entero que da ARCA o solo el enlace.
        store.dataFiscal = value.match(DATA_FISCAL)?.[0] ?? null;
        if (!store.dataFiscal && parseYesNo(cell) !== false) hide("no encuentro el enlace de ARCA (qr.afip.gob.ar o qr.arca.gob.ar)");
        break;
    }
  });

  if (hours.length > 0) store.contact.hours = hours;
  // Si cambia el nombre y no hay un mensaje propio, el mensaje de WhatsApp usa el nombre nuevo.
  if (used.has("name") && !used.has("whatsappMessage")) {
    store.whatsapp.defaultMessage = `¡Hola ${store.name}! Quería hacer una consulta.`;
  }
  return { store, warnings };
}
