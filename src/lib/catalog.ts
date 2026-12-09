// Catálogo de HABIT. Precios en ARS: HIPÓTESIS del Documento Maestro, no aprobados.
// Los precios se leen SIEMPRE del servidor al crear el pago: nunca del navegador.

export type Aroma = { id: string; name: string; notes: string };

// Nombres 02–06: ejemplos de la biblioteca anterior. A definir.
export const AROMAS: Aroma[] = [
  { id: "01", name: "CLARITY", notes: "Bergamota y té blanco" },
  { id: "02", name: "SILENCIO", notes: "Algodón y té verde" },
  { id: "03", name: "AIRE", notes: "Lavanda y eucalipto" },
  { id: "04", name: "ORIGEN", notes: "Cedro, salvia y vetiver" },
  { id: "05", name: "CARÁCTER", notes: "Almizcle y sándalo" },
  { id: "06", name: "REFUGIO", notes: "Vainilla, ámbar y sándalo" },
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
