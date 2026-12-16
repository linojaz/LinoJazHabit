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

export type SavedOrder = { id: string; date: string; total: number; items: string; payment: string; status: string; cart?: string };
export function saveOrder(o: SavedOrder) {
  try {
    const list: SavedOrder[] = JSON.parse(localStorage.getItem(ORDERS_KEY) ?? "[]");
    localStorage.setItem(ORDERS_KEY, JSON.stringify([o, ...list].slice(0, 30)));
  } catch {}
}

// Clientes reconocidos por su celular (WhatsApp). En la tienda real esto vive en la base de datos y Lime;
// en el prototipo se guarda en este navegador.
export const PROFILES_KEY = "linojaz-clientes";
export type Profile = {
  phone: string; name: string; email: string; dni?: string;
  zip?: string; street?: string; number?: string; floor?: string; city?: string; province?: string; shipping?: string;
};
export const normPhone = (p: string) => p.replace(/\D/g, "").replace(/^54/, "").replace(/^9/, "").replace(/^0/, "").slice(-10);

export function findProfile(phone: string): Profile | null {
  const k = normPhone(phone);
  if (k.length < 10) return null;
  try { return (JSON.parse(readLS(PROFILES_KEY, "{}")) as Record<string, Profile>)[k] ?? null; } catch { return null; }
}
export function saveProfile(p: Profile) {
  const k = normPhone(p.phone);
  if (k.length < 10) return;
  try {
    const all = JSON.parse(readLS(PROFILES_KEY, "{}")) as Record<string, Profile>;
    all[k] = { ...all[k], ...Object.fromEntries(Object.entries(p).filter(([, v]) => v)) } as Profile;
    writeLS(PROFILES_KEY, JSON.stringify(all));
  } catch {}
}
