// Catálogo de HABIT. Precios en ARS: HIPÓTESIS del Documento Maestro, no aprobados.
// Los precios se leen SIEMPRE del servidor al crear el pago: nunca del navegador.

export type Aroma = { id: string; name: string; notes: string };

// Biblioteca HABIT = los 6 aromas que ya vende Lino Jaz (SUPUESTO: confirmar con Carolina).
// Notas de Wanama y Bouquet Cher: a completar.
export const AROMAS: Aroma[] = [
  { id: "01", name: "VERBENA", notes: "Fresca · cítrica" },
  { id: "02", name: "FLORES BLANCAS", notes: "Floral · limpia · luminosa" },
  { id: "03", name: "GARDENIA", notes: "Floral · fresca" },
  { id: "04", name: "WANAMA", notes: "Notas a completar" },
  { id: "05", name: "BOUQUET CHER", notes: "Notas a completar" },
  { id: "06", name: "VAINILLA & COCO", notes: "Dulce · cremosa · cálida" },
];

export type Product = {
  sku: string;
  name: string;
  line: "muestrario" | "air" | "fire" | "refill-air" | "refill-fire";
  size: string;
  price: number; // ARS, 0 = precio a definir (no se puede comprar)
  needsAroma: boolean;
  allowsLabel: boolean;
};

export const PRODUCTS: Product[] = [
  { sku: "MUESTRARIO-3", name: "Muestrario de 3 aromas", line: "muestrario", size: "3 × 2 ml", price: 0, needsAroma: false, allowsLabel: false },
  { sku: "AIR-125", name: "Difusor AIR", line: "air", size: "125 ml", price: 29900, needsAroma: true, allowsLabel: true },
  { sku: "FIRE-210", name: "Vela FIRE", line: "fire", size: "210 g", price: 45000, needsAroma: true, allowsLabel: true },
  { sku: "REFILL-AIR-125", name: "Refill difusor", line: "refill-air", size: "125 ml", price: 16900, needsAroma: true, allowsLabel: true },
  { sku: "REFILL-AIR-210", name: "Refill difusor", line: "refill-air", size: "210 ml", price: 24900, needsAroma: true, allowsLabel: true },
  { sku: "REFILL-FIRE-210", name: "Refill vela", line: "refill-fire", size: "210 g", price: 26900, needsAroma: true, allowsLabel: true },
];

export const LABEL_MAX = 20;

export function getProduct(sku: string) {
  return PRODUCTS.find((p) => p.sku === sku);
}

export function getAroma(id: string) {
  return AROMAS.find((a) => a.id === id);
}

export function formatARS(n: number) {
  return n > 0 ? "$" + n.toLocaleString("es-AR") : "Precio a definir";
}
