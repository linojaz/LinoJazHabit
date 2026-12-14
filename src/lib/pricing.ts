import { productPhotos } from "./photos";
// Precios del carrito: se usa igual en el navegador (para mostrar) y en el servidor (para cobrar).
import { getAroma, getProduct, LABEL_MAX } from "./catalog";
import { COUPONS, getStoreProduct, isValidSelection, PROMOS, variantPrice, variantStock, wholesaleOff } from "./store";

export type PricedInput = {
  sku: string;
  aroma?: string;
  aromas?: string[];
  label?: string;
  variant?: Record<string, string>;
  qty: number;
};

export type PricedLine = {
  sku: string;
  title: string;
  detail: string;
  unitPrice: number;
  qty: number;
  wholesale: boolean;
  href?: string;
  kind?: string;
  tone?: string;
  img?: string;
  error?: string;
};

export type Payment = "mercadopago" | "transferencia";

export function priceItem(it: PricedInput): PricedLine {
  const qty = Math.floor(Number(it?.qty));
  const base = { sku: String(it?.sku), qty, wholesale: false, unitPrice: 0, title: "", detail: "", img: undefined as string | undefined };
  if (!(qty >= 1 && qty <= 99)) return { ...base, title: "Producto", error: "Cantidad inválida." };

  // Productos de la tienda Lino Jaz
  const sp = getStoreProduct(String(it.sku));
  if (sp) {
    const sel = it.variant ?? {};
    const line = { ...base, title: sp.name, href: `/productos/${sp.slug}`, kind: sp.kind, tone: sp.tone, img: productPhotos(sp.id)[0], wholesale: !!sp.wholesale };
    if (!isValidSelection(sp, sel)) return { ...line, error: `Elegí las opciones de ${sp.name}.` };
    const unit = variantPrice(sp, sel);
    if (unit <= 0) return { ...line, error: `${sp.name} es a consultar.` };
    const stock = variantStock(sp, sel);
    const detail = sp.options.map((o) => sel[o.name]).filter(Boolean).join(" · ");
    if (stock !== null && qty > stock) return { ...line, unitPrice: unit, detail, error: stock === 0 ? "Sin stock." : `Quedan ${stock}.` };
    return { ...line, unitPrice: unit, detail };
  }

  // Productos HABIT
  const p = getProduct(String(it.sku));
  if (!p) return { ...base, title: "Producto", error: "Hay un producto que ya no existe." };
  const line = { ...base, title: `${p.name} ${p.size}`, href: p.line === "muestrario" ? "/habit/test" : "/habit/refill", kind: p.line.includes("fire") ? "vela" : "difusor", tone: "#dfe0cf" };
  if (qty > 10) return { ...line, error: "Máximo 10 por producto HABIT." };
  if (p.price <= 0) return { ...line, error: `${p.name} todavía no tiene precio definido.` };
  const parts: string[] = [];
  if (p.line === "muestrario") {
    const ids = Array.isArray(it.aromas) ? it.aromas.map(String) : [];
    if (ids.length !== 3 || ids.some((id) => !getAroma(id))) return { ...line, error: "El muestrario necesita 3 aromas del test." };
    parts.push("Aromas " + ids.map((id) => getAroma(id)!.name).join(", "));
  } else if (p.needsAroma) {
    const a = getAroma(String(it.aroma));
    if (!a) return { ...line, error: `Falta elegir el aroma de ${p.name}.` };
    parts.push(a.name);
  }
  if (p.allowsLabel && it.label) {
    const label = String(it.label).trim().slice(0, LABEL_MAX);
    if (label) parts.push(`Etiqueta «${label}»`);
  }
  return { ...line, unitPrice: p.price, detail: parts.join(" · ") };
}

export type Totals = {
  lines: PricedLine[];
  errors: string[];
  subtotal: number;
  wholesaleUnits: number;
  wholesaleOff: number; // 0..0.2
  wholesaleDiscount: number;
  transferDiscount: number;
  couponDiscount: number;
  coupon?: string;
  freeShipping: boolean;
  total: number; // sin envío
};

export function computeTotals(items: PricedInput[], opts: { payment?: Payment; coupon?: string } = {}): Totals {
  const lines = (Array.isArray(items) ? items : []).slice(0, 40).map(priceItem);
  const errors = lines.filter((l) => l.error).map((l) => `${l.title}: ${l.error}`);
  const subtotal = lines.reduce((n, l) => n + l.unitPrice * l.qty, 0);
  const wholesaleUnits = lines.filter((l) => l.wholesale).reduce((n, l) => n + l.qty, 0);
  const off = wholesaleOff(wholesaleUnits);
  const wholesaleBase = lines.filter((l) => l.wholesale).reduce((n, l) => n + l.unitPrice * l.qty, 0);
  const wholesaleDiscount = Math.round(wholesaleBase * off);
  // Los descuentos mayoristas no se acumulan con otras promociones.
  const promoBase = off > 0 ? subtotal - wholesaleBase : subtotal;
  const code = (opts.coupon ?? "").trim().toUpperCase();
  const c = code ? COUPONS[code] : undefined;
  const couponDiscount = c ? Math.round(promoBase * c.off) : 0;
  const transferDiscount = opts.payment === "transferencia" ? Math.round((promoBase - couponDiscount) * PROMOS.transferOff) : 0;
  const total = subtotal - wholesaleDiscount - couponDiscount - transferDiscount;
  return {
    lines, errors, subtotal, wholesaleUnits, wholesaleOff: off, wholesaleDiscount, transferDiscount, couponDiscount,
    coupon: c ? code : undefined, freeShipping: subtotal - wholesaleDiscount >= PROMOS.freeShippingFrom, total,
  };
}
