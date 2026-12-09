import { getAroma, getProduct, LABEL_MAX } from "./catalog";

export type OrderItemInput = { sku: string; aroma?: string; aromas?: string[]; label?: string; qty: number };
export type OrderLine = { sku: string; title: string; description: string; unitPrice: number; qty: number };

/** Valida el carrito contra el catálogo del servidor y arma las líneas con precios oficiales. */
export function buildLines(items: OrderItemInput[]): { lines: OrderLine[]; errors: string[] } {
  const errors: string[] = [];
  const lines: OrderLine[] = [];
  if (!Array.isArray(items) || items.length === 0) return { lines, errors: ["El carrito está vacío."] };
  if (items.length > 30) return { lines, errors: ["Demasiados productos en un pedido."] };

  for (const it of items) {
    const p = getProduct(String(it?.sku));
    const qty = Math.floor(Number(it?.qty));
    if (!p) { errors.push("Hay un producto que ya no existe."); continue; }
    if (!(qty >= 1 && qty <= 10)) { errors.push(`Cantidad inválida para ${p.name}.`); continue; }
    if (p.price <= 0) { errors.push(`${p.name} todavía no tiene precio definido.`); continue; }

    const parts: string[] = [p.size];
    if (p.line === "muestrario") {
      const ids = Array.isArray(it.aromas) ? it.aromas.map(String) : [];
      if (ids.length !== 3 || ids.some((id) => !getAroma(id))) { errors.push("El muestrario necesita 3 aromas del test."); continue; }
      parts.push("Aromas " + ids.join(", "));
    } else if (p.needsAroma) {
      const a = getAroma(String(it.aroma));
      if (!a) { errors.push(`Falta elegir el aroma de ${p.name}.`); continue; }
      parts.push(`N.º ${a.id} ${a.name}`);
    }
    if (p.allowsLabel && it.label) {
      const label = String(it.label).trim().slice(0, LABEL_MAX);
      if (label) parts.push(`Etiqueta «${label}»`);
    }
    lines.push({ sku: p.sku, title: `${p.name} ${p.size}`, description: parts.join(" · "), unitPrice: p.price, qty });
  }
  return { lines, errors };
}

export function total(lines: OrderLine[]) {
  return lines.reduce((n, l) => n + l.unitPrice * l.qty, 0);
}
