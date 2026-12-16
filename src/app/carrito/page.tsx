"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CartLines, FreeShippingBar } from "@/components/store/CartDrawer";
import ShippingCalc from "@/components/store/ShippingCalc";
import { useCart } from "@/lib/cart";
import { COUPON_KEY, NOTE_KEY, readLS, writeLS } from "@/lib/checkout-state";
import { computeTotals } from "@/lib/pricing";
import { COUPONS, formatPrice, PROMOS } from "@/lib/store";
import { decodeCart, whatsappCart } from "@/lib/cart-link";

export default function Carrito() {
  const { items, replace } = useCart();
  const [fromLink, setFromLink] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [couponMsg, setCouponMsg] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCoupon(readLS(COUPON_KEY));
    setNote(readLS(NOTE_KEY));
    // Carrito que llega armado desde WhatsApp: ?c=…
    const shared = decodeCart(new URLSearchParams(location.search).get("c"));
    if (shared.length) {
      replace(shared);
      setFromLink(true);
      history.replaceState(null, "", location.pathname);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const t = computeTotals(items, { coupon });
  const hasErrors = t.errors.length > 0;

  function applyCoupon(e: React.FormEvent) {
    e.preventDefault();
    const code = coupon.trim().toUpperCase();
    if (!code) return;
    if (COUPONS[code]) { writeLS(COUPON_KEY, code); setCouponMsg(`Cupón aplicado: ${COUPONS[code].label}`); }
    else { writeLS(COUPON_KEY, ""); setCouponMsg("Ese cupón no existe o ya venció."); }
  }

  if (items.length === 0) {
    return (
      <section className="wrap section stack" style={{ maxWidth: 720 }}>
        <h1>tu carrito</h1>
        <p>Todavía no agregaste nada.</p>
        <div className="row"><Link className="btn" href="/tienda">Ver productos</Link><Link className="btn btn-ghost" href="/habit/test">Hacé el test de aromas</Link></div>
      </section>
    );
  }

  return (
    <section className="wrap section cart-layout">
      <div className="stack" style={{ gap: 20 }}>
        <h1>tu carrito</h1>
        {fromLink && <p className="notice" role="status">Abrimos el carrito que armaste. Revisalo y seguí cuando quieras.</p>}
        <FreeShippingBar amount={t.subtotal - t.wholesaleDiscount - t.ritualDiscount} />
        <CartLines />
        {t.wholesaleUnits > 0 && t.wholesaleOff === 0 && (
          <p className="notice">Sumando {10 - t.wholesaleUnits} {10 - t.wholesaleUnits === 1 ? "unidad" : "unidades"} más de aromas o gift sets tenés 5% de descuento por cantidad.</p>
        )}
        <label className="field">Nota de regalo (opcional)
          <textarea className="input" rows={3} maxLength={300} value={note} placeholder="La escribimos a mano en una tarjeta." onChange={(e) => { setNote(e.target.value); writeLS(NOTE_KEY, e.target.value); }} />
        </label>
      </div>

      <aside className="sheet sheet-top pad stack" style={{ gap: 14, alignSelf: "start" }}>
        <span className="eyebrow">Resumen</span>
        <div className="row between"><span>Subtotal</span><span>{formatPrice(t.subtotal)}</span></div>
        {t.wholesaleDiscount > 0 && <div className="row between"><span>Descuento por cantidad ({Math.round(t.wholesaleOff * 100)}%)</span><span>−{formatPrice(t.wholesaleDiscount)}</span></div>}
        {t.ritualDiscount > 0 && <div className="row between"><span>Ritual completo{t.ritualSets > 1 ? ` ×${t.ritualSets}` : ""} (10%)</span><span>−{formatPrice(t.ritualDiscount)}</span></div>}
        {t.couponDiscount > 0 && <div className="row between"><span>Cupón {t.coupon}</span><span>−{formatPrice(t.couponDiscount)}</span></div>}
        <div className="row between title" style={{ fontSize: 20, borderTop: "1px solid var(--line)", paddingTop: 12 }}><span>Total</span><span>{formatPrice(t.total)}</span></div>
        <span className="small" style={{ fontSize: 14 }}>{formatPrice(computeTotals(items, { coupon, payment: "transferencia" }).total)} con transferencia · {PROMOS.installments} cuotas sin interés de {formatPrice(t.total / PROMOS.installments)}</span>
        <form onSubmit={applyCoupon} className="stack" style={{ gap: 6 }}>
          <label htmlFor="cupon" className="title" style={{ fontSize: 14 }}>Cupón de descuento</label>
          <div className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
            <input id="cupon" className="input" style={{ flex: 1, minWidth: 0, textTransform: "uppercase" }} value={coupon} onChange={(e) => { setCoupon(e.target.value); setCouponMsg(""); }} />
            <button className="btn btn-ghost" type="submit">Aplicar</button>
          </div>
          {couponMsg && <span className="small" role="status">{couponMsg}</span>}
        </form>
        <ShippingCalc subtotal={t.subtotal - t.wholesaleDiscount - t.ritualDiscount} items={items} compact />
        {hasErrors && <p role="alert" className="small" style={{ color: "var(--oxido)" }}>{t.errors[0]}</p>}
        {hasErrors ? <button className="btn btn-cta" disabled>Iniciar compra</button> : <Link className="btn btn-cta" href="/checkout">Iniciar compra</Link>}
        <a className="btn btn-wa" href={whatsappCart(items)} target="_blank" rel="noreferrer">Seguí por WhatsApp</a>
        <span className="small">Te mandamos este carrito al chat para consultar o pagar por ahí. Lo retomás cuando quieras.</span>
        <Link className="btn btn-ghost" href="/tienda">Seguir comprando</Link>
      </aside>
    </section>
  );
}
