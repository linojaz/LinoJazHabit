// Links que llevan un carrito armado entre la web y WhatsApp (Lime).
// Formato: ?c=<base64url de JSON [[sku, {opciones}, cantidad, aroma?, [aromas]?], …]>
// Lime puede armar el mismo link para un pedido ("tu pedido de siempre") y la web lo abre listo para pagar.
import type { CartItem } from "./cart";
import { computeTotals } from "./pricing";
import { formatPrice } from "./store";
import { waLink } from "./contact";

type Packed = [string, Record<string, string> | 0, number, string?, string[]?];
export type LinkItem = Pick<CartItem, "sku" | "variant" | "qty" | "aroma" | "aromas">;

function b64url(s: string) {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function unb64url(s: string) {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function encodeCart(items: LinkItem[]) {
  const packed: Packed[] = items.map((i) => {
    const row: Packed = [i.sku, i.variant ?? 0, i.qty];
    if (i.aroma || i.aromas) row.push(i.aroma ?? "");
    if (i.aromas) row.push(i.aromas);
    return row;
  });
  return b64url(JSON.stringify(packed));
}

/** Lee un carrito de un link. Devuelve solo los productos que existen y tienen precio. */
export function decodeCart(code: string | null): LinkItem[] {
  if (!code) return [];
  try {
    const raw = JSON.parse(unb64url(code)) as Packed[];
    if (!Array.isArray(raw)) return [];
    const items = raw.slice(0, 40).map(([sku, variant, qty, aroma, aromas]) => ({
      sku: String(sku), variant: variant && typeof variant === "object" ? variant : undefined,
      qty: Math.max(1, Math.min(99, Math.floor(Number(qty)) || 1)), aroma: aroma || undefined, aromas: Array.isArray(aromas) ? aromas.map(String) : undefined,
    }));
    const t = computeTotals(items);
    return items.filter((_, i) => !t.lines[i].error);
  } catch {
    return [];
  }
}

/** Dirección absoluta de una página de la tienda (también en el prototipo, que vive en una subcarpeta). */
export function siteUrl(path: string) {
  if (typeof window === "undefined") return "/" + path.replace(/^\//, "");
  const w = window as unknown as { __ljRoot?: string };
  // Prototipo estático: las páginas son carpeta/index.html.
  if (process.env.NEXT_PUBLIC_STATIC_DEMO === "1") path = path.replace(/^\/?([^?#]*?)\/?(\?|#|$)/, (_, a, b) => `${a}/index.html${b}`);
  return new URL(path.replace(/^\//, ""), w.__ljRoot ?? location.origin + "/").href;
}

/** Mensaje de WhatsApp con el carrito y el link para retomarlo. */
export function whatsappCart(items: LinkItem[]) {
  const t = computeTotals(items);
  const lines = t.lines.map((l) => `• ${l.qty}× ${l.title}${l.detail ? ` (${l.detail})` : ""}`).join("\n");
  const link = siteUrl(`carrito/?c=${encodeCart(items)}`);
  return waLink(`¡Hola Lino Jaz! Armé este pedido en la web:\n${lines}\nTotal: ${formatPrice(t.total)}\n\nMi carrito: ${link}`);
}
