"use client";

import Link from "next/link";
import { useEffect } from "react";
import ProductArt from "@/components/ProductArt";
import { useCart } from "@/lib/cart";
import { computeTotals } from "@/lib/pricing";
import { formatPrice, PROMOS } from "@/lib/store";
import { whatsappCart } from "@/lib/cart-link";

export function FreeShippingBar({ amount }: { amount: number }) {
  const pct = Math.min(100, (amount / PROMOS.freeShippingFrom) * 100);
  const left = PROMOS.freeShippingFrom - amount;
  return (
    <div className="stack" style={{ gap: 6 }}>
      <span style={{ fontSize: 14 }}>{left > 0 ? <>Te faltan <strong>{formatPrice(left)}</strong> para el envío gratis</> : <strong>¡Tenés envío gratis!</strong>}</span>
      <div className="bar"><span style={{ width: `${pct}%` }} /></div>
    </div>
  );
}

export function CartLines({ editable = true }: { editable?: boolean }) {
  const { items, setQty, remove } = useCart();
  const t = computeTotals(items);
  return (
    <ul className="lines">
      {items.map((it, i) => {
        const l = t.lines[i];
        return (
          <li key={it.key}>
            <div className="line-img">{l.img ? <img className="photo" src={l.img} alt="" loading="lazy" /> : <ProductArt kind={l.kind} tone={l.tone} label="" />}</div>
            <div className="stack" style={{ gap: 4, flex: 1, minWidth: 0 }}>
              {l.href ? <Link href={l.href} className="title" style={{ fontSize: 15, color: "var(--carbon)", textDecoration: "none" }}>{l.title}</Link> : <span className="title" style={{ fontSize: 15 }}>{l.title}</span>}
              {l.detail && <span className="small">{l.detail}</span>}
              {l.error && <span className="small" style={{ color: "var(--oxido)" }}>{l.error}</span>}
              {editable ? (
                <div className="row" style={{ gap: 10 }}>
                  <div className="qty qty-sm">
                    <button type="button" aria-label="Restar uno" onClick={() => setQty(it.key, it.qty - 1)}>−</button>
                    <input aria-label="Cantidad" inputMode="numeric" value={it.qty} onChange={(e) => setQty(it.key, Number(e.target.value.replace(/\D/g, "")) || 1)} />
                    <button type="button" aria-label="Sumar uno" onClick={() => setQty(it.key, it.qty + 1)}>+</button>
                  </div>
                  <button className="linkbtn" onClick={() => remove(it.key)}>Quitar</button>
                </div>
              ) : <span className="small">Cantidad: {it.qty}</span>}
            </div>
            <span className="title" style={{ fontSize: 15, whiteSpace: "nowrap" }}>{formatPrice(l.unitPrice * l.qty)}</span>
          </li>
        );
      })}
    </ul>
  );
}

export default function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { items } = useCart();
  const t = computeTotals(items);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="drawer-bg" onClick={onClose}>
      <aside className="drawer drawer-right" onClick={(e) => e.stopPropagation()} aria-label="Carrito de compras" role="dialog" aria-modal="true">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <h2 style={{ fontSize: 24 }}>tu carrito</h2>
          <button className="iconbtn" aria-label="Cerrar carrito" onClick={onClose}>✕</button>
        </div>
        {items.length === 0 ? (
          <div className="stack">
            <p>El carrito está vacío.</p>
            <Link className="btn" href="/tienda" onClick={onClose}>Ver productos</Link>
          </div>
        ) : (
          <>
            <FreeShippingBar amount={t.subtotal - t.wholesaleDiscount - t.ritualDiscount} />
            <div style={{ overflowY: "auto", flex: 1 }}><CartLines /></div>
            <div className="stack" style={{ gap: 8, borderTop: "1px solid var(--line)", paddingTop: 14 }}>
              {t.wholesaleDiscount > 0 && <div className="row between"><span>Descuento por cantidad ({Math.round(t.wholesaleOff * 100)}%)</span><span>−{formatPrice(t.wholesaleDiscount)}</span></div>}
              {t.ritualDiscount > 0 && <div className="row between"><span>Ritual completo{t.ritualSets > 1 ? ` ×${t.ritualSets}` : ""} (10%)</span><span>−{formatPrice(t.ritualDiscount)}</span></div>}
              <div className="row between title" style={{ fontSize: 18 }}><span>Subtotal</span><span>{formatPrice(t.total)}</span></div>
              <span className="small">O {formatPrice(computeTotals(items, { payment: "transferencia" }).total)} pagando con transferencia</span>
              <Link className="btn btn-cta" href="/checkout" onClick={onClose}>Iniciar compra</Link>
              <div className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
                <Link className="btn btn-ghost" style={{ flex: 1 }} href="/carrito" onClick={onClose}>Ver carrito</Link>
                <a className="btn btn-wa" style={{ flex: 1 }} href={whatsappCart(items)} target="_blank" rel="noreferrer">Seguí por WhatsApp</a>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
