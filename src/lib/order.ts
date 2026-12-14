import { computeTotals, type Payment, type PricedInput, type Totals } from "./pricing";

export type OrderItemInput = PricedInput;
export type MpItem = { id: string; title: string; description: string; quantity: number; unit_price: number };

/** Valida el carrito contra el catálogo del servidor y arma los ítems para Mercado Pago con precios oficiales. */
export function buildOrder(items: OrderItemInput[], opts: { payment?: Payment; coupon?: string } = {}): { totals: Totals; mpItems: MpItem[]; errors: string[] } {
  if (!Array.isArray(items) || items.length === 0) return { totals: computeTotals([]), mpItems: [], errors: ["El carrito está vacío."] };
  if (items.length > 40) return { totals: computeTotals([]), mpItems: [], errors: ["Demasiados productos en un pedido."] };
  const totals = computeTotals(items, opts);
  if (totals.errors.length) return { totals, mpItems: [], errors: totals.errors };
  const discounted = totals.total !== totals.subtotal;
  // Mercado Pago no acepta ítems negativos: con descuentos se cobra el pedido como un solo ítem con el total exacto.
  const mpItems: MpItem[] = discounted
    ? [{ id: "PEDIDO", title: "Pedido Lino Jaz", description: describe(totals).slice(0, 250), quantity: 1, unit_price: totals.total }]
    : totals.lines.map((l) => ({ id: l.sku, title: l.title, description: l.detail || l.title, quantity: l.qty, unit_price: l.unitPrice }));
  return { totals, mpItems, errors: [] };
}

export function describe(t: Totals) {
  return t.lines.map((l) => `${l.qty}× ${l.title}${l.detail ? ` (${l.detail})` : ""}`).join(" | ");
}
