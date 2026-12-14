"use client";

import { go } from "@/lib/nav";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart";
import { CartLines } from "@/components/store/CartDrawer";
import { isCordobaCapital, shippingOptions, ZIP_KEY } from "@/components/store/ShippingCalc";
import { COUPON_KEY, NOTE_KEY, readLS, saveOrder, USER_KEY, writeLS } from "@/lib/checkout-state";
import { computeTotals, type Payment } from "@/lib/pricing";
import { formatPrice, PROMOS, type ShippingId } from "@/lib/store";

const PROVINCIAS = ["Buenos Aires", "CABA", "Catamarca", "Chaco", "Chubut", "Córdoba", "Corrientes", "Entre Ríos", "Formosa", "Jujuy", "La Pampa", "La Rioja", "Mendoza", "Misiones", "Neuquén", "Río Negro", "Salta", "San Juan", "San Luis", "Santa Cruz", "Santa Fe", "Santiago del Estero", "Tierra del Fuego", "Tucumán"];

function demoId() {
  return "DEMO-" + Date.now().toString(36).toUpperCase();
}

export default function Checkout() {
  const { items, clear } = useCart();
  const router = useRouter();
  const [zip, setZip] = useState("");
  const [shipping, setShipping] = useState<ShippingId | "">("");
  const [payment, setPayment] = useState<Payment>("mercadopago");
  const [coupon, setCoupon] = useState("");
  const [note, setNote] = useState("");
  const [user, setUser] = useState<{ name?: string; email?: string; phone?: string }>({});
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setZip(readLS(ZIP_KEY));
    setCoupon(readLS(COUPON_KEY));
    setNote(readLS(NOTE_KEY));
    try { setUser(JSON.parse(readLS(USER_KEY, "{}"))); } catch {}
  }, []);

  const t = computeTotals(items, { payment, coupon });
  const zipOk = zip.replace(/\D/g, "").length === 4;
  const options = zipOk ? shippingOptions(zip) : [];
  const cordoba = shipping === "cordoba";
  const pickup = shipping.endsWith("sucursal");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (!shipping) { setError("Elegí cómo querés recibir tu pedido."); return; }
    const f = new FormData(e.currentTarget);
    const address = cordoba ? "" : [f.get("street"), f.get("number"), f.get("floor"), f.get("city"), f.get("province")].filter(Boolean).join(", ");
    setSending(true);
    writeLS(ZIP_KEY, zip);
    const record = (id: string) => saveOrder({
      id, date: new Date().toLocaleDateString("es-AR"), total: t.total, payment: payment === "transferencia" ? "Transferencia" : "Mercado Pago",
      items: t.lines.map((l) => `${l.qty}× ${l.title}`).join(", "), status: payment === "transferencia" ? "Esperando transferencia" : "Pago aprobado (demo)",
    });

    if (process.env.NEXT_PUBLIC_STATIC_DEMO === "1") {
      // Prototipo estático: no hay servidor ni cobro.
      const id = demoId();
      record(id);
      clear();
      go(router, payment === "transferencia" ? `/pago/pendiente/?transferencia=1&external_reference=${id}` : `/pago/exito/?demo=1&external_reference=${id}`);
      return;
    }
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map(({ sku, aroma, aromas, label, variant, qty }) => ({ sku, aroma, aromas, label, variant, qty })),
          payment, coupon, note,
          buyer: {
            name: f.get("name"), email: f.get("email"), phone: f.get("phone"), dni: f.get("dni"),
            zip, address, shipping, whatsappOptIn: f.get("whatsapp") === "on",
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "No pudimos iniciar el pago.");
      record(data.orderId);
      // data.redirect es la URL de Mercado Pago (externa) o una página propia (demo o transferencia).
      if (String(data.redirect).startsWith("/")) { clear(); go(router, data.redirect); }
      else window.location.assign(data.redirect);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No pudimos iniciar el pago.");
      setSending(false);
    }
  }

  if (items.length === 0) {
    return (
      <section className="wrap section stack">
        <h1>no hay nada para pagar</h1>
        <div><Link className="btn" href="/tienda">Ver productos</Link></div>
      </section>
    );
  }

  return (
    <section className="wrap section cart-layout">
      <form onSubmit={submit} className="stack" style={{ gap: 28 }}>
        <h1>finalizar compra</h1>

        <fieldset className="step">
          <legend><span className="stepn">1</span> Tus datos</legend>
          <div className="fgrid">
            <label className="field">Email<input className="input" name="email" type="email" required autoComplete="email" defaultValue={user.email} /></label>
            <label className="field">Nombre y apellido<input className="input" name="name" required autoComplete="name" defaultValue={user.name} /></label>
            <label className="field">Celular (WhatsApp)<input className="input" name="phone" type="tel" required autoComplete="tel" placeholder="351 000 0000" defaultValue={user.phone} /></label>
            <label className="field">DNI o CUIT<input className="input" name="dni" inputMode="numeric" required /></label>
          </div>
        </fieldset>

        <fieldset className="step">
          <legend><span className="stepn">2</span> Entrega</legend>
          <label className="field" style={{ maxWidth: 260 }}>Código postal
            <input className="input" inputMode="numeric" required value={zip} onChange={(e) => { setZip(e.target.value); setShipping(""); }} autoComplete="postal-code" />
          </label>
          {zipOk ? (
            <div className="stack" style={{ gap: 8 }} role="radiogroup" aria-label="Forma de envío">
              {options.map((m) => (
                <label key={m.id} className="radio-card">
                  <input type="radio" name="shipping" checked={shipping === m.id} onChange={() => setShipping(m.id)} />
                  <span style={{ flex: 1 }}><strong>{m.group}</strong> · {m.label}<br /><span className="small">{m.eta}</span></span>
                  <strong>{t.freeShipping ? "Gratis" : m.id === "cordoba" ? "A coordinar" : "A cotizar"}</strong>
                </label>
              ))}
              {isCordobaCapital(zip) && <p className="small">Estás en Córdoba capital: podés elegir la entrega coordinada por WhatsApp.</p>}
            </div>
          ) : <p className="small">Ingresá tu código postal para ver las formas de envío.</p>}

          {shipping && !cordoba && (
            <div className="fgrid">
              <label className="field">Calle<input className="input" name="street" required autoComplete="address-line1" /></label>
              <label className="field">Número<input className="input" name="number" required /></label>
              <label className="field">Piso y depto (opcional)<input className="input" name="floor" /></label>
              <label className="field">Ciudad<input className="input" name="city" required autoComplete="address-level2" /></label>
              <label className="field">Provincia
                <select className="input select" name="province" required defaultValue={isCordobaCapital(zip) ? "Córdoba" : ""}>
                  <option value="" disabled>Elegí</option>
                  {PROVINCIAS.map((p) => <option key={p}>{p}</option>)}
                </select>
              </label>
              {pickup && <p className="small" style={{ gridColumn: "1 / -1" }}>Te avisamos por WhatsApp a qué sucursal llega y cuándo podés retirarlo.</p>}
            </div>
          )}
          {cordoba && <p className="notice">Te escribimos por WhatsApp desde el número de Lino Jaz para pedirte la dirección y coordinar el día. Es seguro: somos la misma tienda.</p>}
        </fieldset>

        <fieldset className="step">
          <legend><span className="stepn">3</span> Pago</legend>
          <div className="stack" style={{ gap: 8 }} role="radiogroup" aria-label="Medio de pago">
            <label className="radio-card">
              <input type="radio" name="payment" checked={payment === "mercadopago"} onChange={() => setPayment("mercadopago")} />
              <span style={{ flex: 1 }}><strong>Mercado Pago</strong><br /><span className="small">Tarjeta de crédito ({PROMOS.installments} cuotas sin interés), débito, dinero en cuenta o efectivo en Pago Fácil y Rapipago.</span></span>
            </label>
            <label className="radio-card">
              <input type="radio" name="payment" checked={payment === "transferencia"} onChange={() => setPayment("transferencia")} />
              <span style={{ flex: 1 }}><strong>Transferencia bancaria · 10% OFF</strong><br /><span className="small">Te mostramos el CBU al confirmar. Tenés 48 h para transferir.</span></span>
            </label>
          </div>
        </fieldset>

        <label className="row" style={{ gap: 10, alignItems: "flex-start", fontSize: 14, flexWrap: "nowrap" }}>
          <input type="checkbox" name="whatsapp" defaultChecked style={{ width: 20, height: 20, marginTop: 2, accentColor: "var(--oliva)" }} />
          Quiero recibir por WhatsApp el estado de mi pedido y un aviso cuando se esté por terminar mi vela o difusor.
        </label>

        {error && <p role="alert" style={{ color: "var(--oxido)", fontWeight: 600 }}>{error}</p>}
        <div className="row">
          <button className="btn btn-cta" type="submit" disabled={sending || t.errors.length > 0}>
            {sending ? "Procesando…" : payment === "transferencia" ? `Confirmar pedido · ${formatPrice(t.total)}` : `Pagar ${formatPrice(t.total)} con Mercado Pago`}
          </button>
          <Link href="/carrito" className="btn btn-ghost">Volver al carrito</Link>
        </div>
        <p className="small">Al confirmar aceptás los <Link href="/pagina/cambios-y-devoluciones">términos de cambios y devoluciones</Link>.</p>
      </form>

      <aside className="sheet sheet-top pad stack" style={{ gap: 12, alignSelf: "start" }}>
        <span className="eyebrow">Tu pedido</span>
        <CartLines editable={false} />
        <div className="row between"><span>Subtotal</span><span>{formatPrice(t.subtotal)}</span></div>
        {t.wholesaleDiscount > 0 && <div className="row between"><span>Descuento por cantidad</span><span>−{formatPrice(t.wholesaleDiscount)}</span></div>}
        {t.couponDiscount > 0 && <div className="row between"><span>Cupón {t.coupon}</span><span>−{formatPrice(t.couponDiscount)}</span></div>}
        {t.transferDiscount > 0 && <div className="row between"><span>10% transferencia</span><span>−{formatPrice(t.transferDiscount)}</span></div>}
        <div className="row between"><span>Envío</span><span>{t.freeShipping ? "Gratis" : shipping === "cordoba" ? "A coordinar" : shipping ? "Se cobra aparte" : "—"}</span></div>
        <div className="row between title" style={{ borderTop: "1px solid var(--line)", paddingTop: 12, fontSize: 20 }}><span>Total</span><span>{formatPrice(t.total)}</span></div>
        {note && <p className="small">Nota de regalo: «{note}»</p>}
      </aside>
    </section>
  );
}
