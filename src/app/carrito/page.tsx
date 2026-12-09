"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";
import { formatARS, getAroma, getProduct } from "@/lib/catalog";

export default function Carrito() {
  const { items, setQty, remove } = useCart();
  const sum = items.reduce((n, i) => n + (getProduct(i.sku)?.price ?? 0) * i.qty, 0);
  const missingPrice = items.some((i) => (getProduct(i.sku)?.price ?? 0) <= 0);

  return (
    <section className="wrap section stack" style={{ gap: 24, maxWidth: 900 }}>
      <h1>tu carrito</h1>
      {items.length === 0 && (
        <div className="stack">
          <p>Todavía no agregaste nada.</p>
          <div><Link className="btn" href="/habit/test">Hacé el test de aromas</Link></div>
        </div>
      )}
      {items.map((i) => {
        const p = getProduct(i.sku);
        if (!p) return null;
        const detail = p.line === "muestrario"
          ? "Aromas " + (i.aromas ?? []).map((id) => `${id} ${getAroma(id)?.name ?? ""}`).join(", ")
          : `N.º ${i.aroma} ${getAroma(i.aroma ?? "")?.name ?? ""}`;
        return (
          <div key={i.key} className="sheet pad row" style={{ gap: 16, justifyContent: "space-between" }}>
            <div className="stack" style={{ gap: 4, flex: "1 1 260px" }}>
              <strong className="title" style={{ fontSize: 16 }}>{p.name} {p.size}</strong>
              <span className="small" style={{ fontSize: 14 }}>{detail}{i.label ? ` · Etiqueta «${i.label}»` : ""}</span>
            </div>
            <label className="row small" style={{ gap: 8 }}>
              Cantidad
              <input className="input" type="number" min={1} max={10} value={i.qty} onChange={(e) => setQty(i.key, Number(e.target.value))} style={{ width: 72, minHeight: 40, padding: 8 }} />
            </label>
            <span className="price" style={{ fontSize: 16 }}>{formatARS(p.price * i.qty)}</span>
            <button className="btn btn-ghost" style={{ minHeight: 40, padding: "8px 14px", fontSize: 13 }} onClick={() => remove(i.key)}>Quitar</button>
          </div>
        );
      })}
      {items.length > 0 && (
        <div className="stack" style={{ borderTop: "2px solid var(--carbon)", paddingTop: 16 }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <span className="title" style={{ fontSize: 18 }}>Subtotal</span>
            <span className="price">{formatARS(sum)}</span>
          </div>
          {missingPrice && <p className="small" role="status">Hay productos sin precio definido: todavía no se pueden pagar.</p>}
          <div className="row" style={{ justifyContent: "flex-end" }}>
            <Link href="/habit" className="btn btn-ghost">Seguir comprando</Link>
            {missingPrice
              ? <button className="btn" disabled>Continuar</button>
              : <Link href="/checkout" className="btn">Continuar</Link>}
          </div>
        </div>
      )}
    </section>
  );
}
