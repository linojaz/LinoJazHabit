// Pequeño estado compartido entre carrito y checkout (cupón y nota de regalo), guardado en el navegador.
export const COUPON_KEY = "linojaz-cupon";
export const NOTE_KEY = "linojaz-nota";
export const ORDERS_KEY = "linojaz-pedidos";
export const USER_KEY = "linojaz-usuario";
export const DRAFT_KEY = "linojaz-checkout-borrador"; // datos de contacto para recordar el carrito
export const ABANDON_KEY = "linojaz-carrito-abandonado"; // marca de tiempo si salió del checkout sin pagar

export function readLS(key: string, fallback = "") {
  try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
}
export function writeLS(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch {}
}

export type SavedOrder = { id: string; date: string; total: number; items: string; payment: string; status: string };
export function saveOrder(o: SavedOrder) {
  try {
    const list: SavedOrder[] = JSON.parse(localStorage.getItem(ORDERS_KEY) ?? "[]");
    localStorage.setItem(ORDERS_KEY, JSON.stringify([o, ...list].slice(0, 30)));
  } catch {}
}
