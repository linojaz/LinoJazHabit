// Envíos: paquete por peso y medidas, y costo según el código postal de destino.
// Peso y medidas copiados de Tiendanube (16/12/2026): [kg, ancho, alto, profundidad en cm] de cada producto.
// Igual que Tiendanube: el correo cobra el mayor entre el peso real y el peso volumétrico (aforado).
import { getStoreProduct, SHIPPING_METHODS, type ShippingId } from "./store";
import { getProduct } from "./catalog";

export const DIMS: Record<string, [number, number, number, number]> = {
  "367366851": [0.21, 12, 12, 12],
  "367367968": [0.21, 12, 12, 12],
  "367368524": [0.21, 12, 12, 12],
  "367370305": [0.21, 12, 12, 12],
  "367373009": [0.125, 12, 23, 12],
  "367376357": [0.25, 12, 23, 12],
  "367379075": [0.25, 12, 23, 12],
  "367437785": [0.8, 30, 10, 35],
  "367439939": [0.8, 30, 10, 35],
  "367446688": [3, 80, 100, 6],
  "373072404": [0.45, 13, 24, 25],
  "373072424": [0.6, 13, 24, 25],
  "373072653": [1.4, 30, 24, 35],
  "373072698": [1.7, 30, 24, 40],
  "373079073": [0.03, 12, 3, 12],
  "373079961": [0.2, 23, 5, 29],
  "375408455": [0.25, 12, 23, 12],
  "375423058": [0.6, 13, 24, 25],
  "383363677": [0.219, 35, 35, 1],
  "383364880": [0.031, 12, 12, 1],
  "383365387": [0.053, 12, 4, 4],
  "383365608": [0.062, 11, 7, 7],
  "383365799": [0.065, 11, 5, 5],
  "383366933": [0.154, 23, 6, 6],
  "383367325": [0.305, 25, 10, 10],
  "383367830": [0.1, 25, 3, 3],
  "383368024": [0.158, 25, 6, 6],
  "383368269": [1.44, 40, 30, 30],
  "383368546": [0.134, 24, 2, 2],
  "383368879": [0.15, 21, 3, 3],
  "386831266": [0.21, 12, 12, 12],
  "367437997": [0.8, 30, 10, 35],
};

// Productos HABIT (muestrario y refills) todavía sin medir: SUPUESTO hasta tener los envases reales.
const HABIT_DIMS: [number, number, number, number] = [0.25, 12, 23, 12];
const SAMPLER_DIMS: [number, number, number, number] = [0.15, 15, 5, 10];

// SUPUESTOS a confirmar con el contrato del correo:
export const AFORO_KG_M3 = 350; // peso volumétrico: 350 kg por m³ (aforo habitual en Argentina)
const PACKING_KG = 0.1; // caja y relleno
const PACKING_VOL = 1.15; // 15% más de volumen por la caja

export type Pack = { realKg: number; volKg: number; billKg: number; units: number };

export function packageFor(items: { sku: string; qty: number }[]): Pack {
  let realKg = 0, cm3 = 0, units = 0;
  for (const it of items) {
    const qty = Math.max(0, Math.floor(Number(it.qty)) || 0);
    const sp = getStoreProduct(String(it.sku));
    const hp = sp ? undefined : getProduct(String(it.sku));
    const d = sp ? DIMS[sp.id] : hp ? (hp.line === "muestrario" ? SAMPLER_DIMS : HABIT_DIMS) : undefined;
    if (!d) continue;
    realKg += d[0] * qty;
    cm3 += d[1] * d[2] * d[3] * qty;
    units += qty;
  }
  if (!units) return { realKg: 0, volKg: 0, billKg: 0, units: 0 };
  realKg += PACKING_KG;
  const volKg = (cm3 * PACKING_VOL / 1e6) * AFORO_KG_M3;
  const billKg = Math.max(realKg, volKg);
  return { realKg: round(realKg), volKg: round(volKg), billKg: round(billKg), units };
}
const round = (n: number) => Math.round(n * 100) / 100;

/** Zona de destino según el código postal (Córdoba es el origen). */
export function zoneFor(zip: string): "local" | "cordoba" | "centro" | "lejos" | "patagonia" | null {
  const n = Number(zip.replace(/\D/g, "").slice(0, 4));
  if (!n || n < 1000) return null;
  if (n >= 5000 && n <= 5025) return "local";
  if ((n >= 5000 && n <= 5299) || (n >= 5800 && n <= 5999)) return "cordoba";
  if (n >= 8300 || (n >= 9000)) return "patagonia";
  if ((n >= 3300 && n <= 3699) || (n >= 4000 && n <= 4799)) return "lejos";
  return "centro";
}

// TARIFAS DE EJEMPLO (no son de Andreani ni del Correo): sirven para el prototipo hasta conectar
// el cotizador real con la cuenta de Lino Jaz. Precio = base hasta 1 kg + adicional por kg, por zona.
const BASE: Record<Exclude<ShippingId, "cordoba">, number> = {
  "correo-domicilio": 6200, "correo-expreso": 7900, "correo-sucursal": 5600, "andreani-domicilio": 6900, "andreani-sucursal": 5400,
};
const ZONE_X = { local: 0.8, cordoba: 1, centro: 1.25, lejos: 1.45, patagonia: 1.75 } as const;
const PER_KG = 1300;

export type ShipQuote = { id: ShippingId; group: string; label: string; eta: string; price: number | null };

/** Opciones de envío con su costo. price null = a coordinar por WhatsApp. */
export function quoteShipping(zip: string, pack: Pack): ShipQuote[] {
  const zone = zoneFor(zip);
  if (!zone) return [];
  // TODO cotizador real: con la credencial de Andreani (portal PyME) y la cuenta de MiCorreo,
  // pedir acá la tarifa con CP de origen 5000, CP de destino, peso aforado y valor declarado.
  return SHIPPING_METHODS.filter((m) => m.id !== "cordoba" || zone === "local").map((m) => {
    if (m.id === "cordoba") return { ...m, price: null };
    const extra = Math.max(0, Math.ceil(pack.billKg) - 1);
    const price = Math.round(((BASE[m.id] + extra * PER_KG) * ZONE_X[zone]) / 100) * 100;
    return { ...m, price };
  });
}

export const SHIPPING_IS_ESTIMATE = true;
