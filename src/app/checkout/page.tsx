"use client";

import { go } from "@/lib/nav";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart";
import { CartLines } from "@/components/store/CartDrawer";
import { isCordobaCapital, priceLabel, ZIP_KEY } from "@/components/store/ShippingCalc";
import { packageFor, quoteShipping, SHIPPING_IS_ESTIMATE } from "@/lib/shipping";
import { encodeCart } from "@/lib/cart-link";
import { ABANDON_KEY, COUPON_KEY, DRAFT_KEY, findProfile, normPhone, NOTE_KEY, readLS, saveOrder, saveProfile, USER_KEY, writeLS, type Profile } from "@/lib/checkout-state";
import { computeTotals, type Payment } from "@/lib/pricing";
import { formatPrice, PROMOS, type ShippingId } from "@/lib/store";

const PROVINCIAS = ["Buenos Aires", "CABA", "Catamarca", "Chaco", "Chubut", "Córdoba", "Corrientes", "Entre Ríos", "Formosa", "Jujuy", "La Pampa", "La Rioja", "Mendoza", "Misiones", "Neuquén", "Río Negro", "Salta", "San Juan", "San Luis", "Santa Cruz", "Santa Fe", "Santiago del Estero", "Tierra del Fuego", "Tucumán"];

/** Provincia (y ciudad, cuando es obvia) a partir del código postal. Aproximado: el cliente puede corregirlo. */
function guessFromZip(zip: string): { province?: string; city?: string } {
  const n = Number(zip.replace(/\D/g, "").slice(0, 4));
  if (!n) return {};
  if (n >= 5000 && n <= 5025) return { province: "Córdoba", city: "Córdoba" };
  if (n >= 1000 && n <= 1499) return { province: "CABA", city: "Ciudad Autónoma de Buenos Aires" };
  const ranges: [number, number, string][] = [
    [1500, 1999, "Buenos Aires"], [6000, 8199, "Buenos Aires"], [2000, 2999, "Santa Fe"], [3000, 3099, "Santa Fe"], [3100, 3299, "Entre Ríos"],
    [3300, 3399, "Misiones"], [3400, 3499, "Corrientes"], [3500, 3599, "Chaco"], [3600, 3699, "Formosa"], [4000, 4199, "Tucumán"],
    [4200, 4399, "Santiago del Estero"], [4400, 4599, "Salta"], [4600, 4699, "Jujuy"], [4700, 4799, "Catamarca"], [5000, 5299, "Córdoba"],
    [5300, 5399, "La Rioja"], [5400, 5499, "San Juan"], [5500, 5699, "Mendoza"], [5700, 5799, "San Luis"], [5800, 5999, "Córdoba"],
    [8200, 8299, "La Pampa"], [8300, 8399, "Neuquén"], [8400, 8599, "Río Negro"], [9000, 9199, "Chubut"], [9200, 9399, "Chubut"],
    [9400, 9499, "Santa Cruz"], [9410, 9420, "Tierra del Fuego"],
  ];
  const hit = ranges.filter(([a, b]) => n >= a && n <= b).pop();
  return hit ? { province: hit[2] } : {};
}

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
  const [phone, setPhone] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [quick, setQuick] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [gift, setGift] = useState(false);
  const [editData, setEditData] = useState(false);
  const paid = useRef(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setZip(readLS(ZIP_KEY));
    setCoupon(readLS(COUPON_KEY));
    setNote(readLS(NOTE_KEY));
    // Si ya compró en este navegador, arrancamos con su celular y lo reconocemos.
    let last: { phone?: string } = {};
    try { last = JSON.parse(readLS(USER_KEY, "{}")); } catch {}
    if (last.phone) lookup(String(last.phone));
    // ?rapido=1: viene de "tu pedido de siempre" (recompra) y va directo al pago.
    if (new URLSearchParams(location.search).get("rapido") === "1") setQuick(true);
    if (readLS(NOTE_KEY)) setGift(true);
    // Si se va sin pagar, queda marcado para el recordatorio de carrito (en la tienda real lo manda Lime por WhatsApp).
    const mark = () => { if (!paid.current) writeLS(ABANDON_KEY, String(Date.now())); };
    addEventListener("pagehide", mark);
    return () => { removeEventListener("pagehide", mark); mark(); };
  }, []);

  /** Con el celular buscamos al cliente: si ya compró, completamos todo lo demás. */
  function lookup(value: string) {
    setPhone(value);
    if (normPhone(value).length < 10) { setProfile(null); return; }
    const found = findProfile(value);
    setProfile(found);
    setEditData(false);
    if (found?.zip) {
      setZip(found.zip);
      if (found.shipping) setShipping(found.shipping as ShippingId);
    }
  }

  /** Guarda los datos de contacto apenas se completan, para poder recordarle el carrito si no termina. */
  function saveDraft(form: HTMLFormElement | null) {
    if (!form) return;
    const f = new FormData(form);
    const draft = { name: String(f.get("name") ?? ""), email: String(f.get("email") ?? ""), phone: String(f.get("phone") ?? ""), at: Date.now() };
    if (!draft.phone && !draft.email) return;
    writeLS(DRAFT_KEY, JSON.stringify(draft));
    if (process.env.NEXT_PUBLIC_STATIC_DEMO !== "1" && draft.phone && f.get("whatsapp") === "on") {
      fetch("/api/carrito-abandonado", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...draft, items: items.map(({ sku, variant, qty }) => ({ sku, variant, qty })) }),
      }).catch(() => {});
    }
  }
  const guess = guessFromZip(zip);
  const known = !!profile && !editData;
  const addressKnown = known && !!(profile?.street && profile?.city) && profile?.zip === zip;
  const phoneOk = normPhone(phone).length === 10;

  const t = computeTotals(items, { payment, coupon });
  const zipOk = zip.replace(/\D/g, "").length === 4;
  const options = zipOk ? quoteShipping(zip, packageFor(items)) : [];
  const chosen = options.find((m) => m.id === shipping);
  const shipCost = t.freeShipping || !chosen?.price ? 0 : chosen.price;
  const grandTotal = t.total + shipCost;
  const cordoba = shipping === "cordoba";
  const pickup = shipping.endsWith("sucursal");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (!shipping) { setError("Elegí cómo querés recibir tu pedido."); return; }
    const f = new FormData(e.currentTarget);
    const address = cordoba ? "" : [f.get("street"), f.get("number"), f.get("floor"), f.get("city"), f.get("province")].filter(Boolean).join(", ");
    setSending(true);
    paid.current = true;
    writeLS(ZIP_KEY, zip);
    writeLS(ABANDON_KEY, "");
    writeLS(USER_KEY, JSON.stringify({ name: f.get("name"), email: f.get("email"), phone: f.get("phone") }));
    saveProfile({
      phone: String(f.get("phone") ?? ""), name: String(f.get("name") ?? ""), email: String(f.get("email") ?? ""), dni: String(f.get("dni") ?? ""),
      zip, shipping, street: String(f.get("street") ?? ""), number: String(f.get("number") ?? ""), floor: String(f.get("floor") ?? ""),
      city: String(f.get("city") ?? ""), province: String(f.get("province") ?? ""),
    });
    const giftData = gift ? {
      to: String(f.get("giftTo") ?? ""), phone: String(f.get("giftPhone") ?? ""), note, hidePrices: f.get("hidePrices") === "on", date: String(f.get("giftDate") ?? ""),
    } : undefined;
    const record = (id: string) => saveOrder({
      id, date: new Date().toLocaleDateString("es-AR"), total: grandTotal, cart: encodeCart(items), payment: payment === "transferencia" ? "Transferencia" : "Mercado Pago",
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
          payment, coupon, note: gift ? note : "", gift: giftData,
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
      paid.current = false;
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
      <form onSubmit={submit} onBlur={(e) => saveDraft(e.currentTarget)} className="stack" style={{ gap: 28 }}>
        <div className="stack" style={{ gap: 6 }}>
          <h1>finalizar compra</h1>
          <p className="small" style={{ fontSize: 14 }}>Todo en una sola página · Pago seguro con Mercado Pago · {PROMOS.installments} cuotas sin interés</p>
        </div>

        {quick && known && shipping && (cordoba || addressKnown) && (
          <div className="co-found" style={{ flexDirection: "column", gap: 12 }}>
            <span><strong>Pago rápido.</strong> Tus datos y la entrega quedan como la última vez{t.freeShipping ? ", con envío gratis" : ""}. Si querés cambiar algo, lo hacés más abajo.</span>
            <button className="btn btn-cta btn-lg" type="submit" disabled={sending || t.errors.length > 0} style={{ alignSelf: "stretch" }}>
              {sending ? "Procesando…" : `Pagar ${formatPrice(grandTotal)} con Mercado Pago`}
            </button>
          </div>
        )}

        <details className="co-mini">
          <summary><span>Ver tu pedido ({items.reduce((n, i) => n + i.qty, 0)})</span><strong>{formatPrice(grandTotal)}</strong></summary>
          <CartLines editable={false} />
        </details>

        <fieldset className="step">
          <legend><span className="stepn">1</span> Tus datos</legend>
          <div className="co-phone">
            <label className="field">Tu celular (WhatsApp)
              <input className="input" name="phone" type="tel" required autoComplete="tel" inputMode="tel" placeholder="351 000 0000" value={phone} onChange={(e) => lookup(e.target.value)} autoFocus={!phone} />
            </label>
            <span className="small" style={{ paddingBottom: 12 }}>{known ? "" : "Con tu número te reconocemos la próxima vez y te avisamos cada paso por WhatsApp."}</span>
          </div>
          {known && profile && (
            <div className="co-found" role="status">
              <span><strong>¡Hola {profile.name.split(" ")[0]}!</strong> Ya te conocemos: usamos tus datos de la última compra.<br /><span className="small">{profile.email}{profile.dni ? ` · DNI ${profile.dni}` : ""}</span></span>
              <button type="button" className="linkbtn" onClick={() => setEditData(true)}>Cambiar</button>
            </div>
          )}
          <div className="fgrid" hidden={known || !phoneOk}>
            <label className="field">Nombre y apellido<input key={`n${profile?.phone}`} className="input" name="name" required autoComplete="name" defaultValue={profile?.name} /></label>
            <label className="field">Email<input key={`e${profile?.phone}`} className="input" name="email" type="email" required autoComplete="email" defaultValue={profile?.email} /></label>
            <label className="field">DNI o CUIT<input key={`d${profile?.phone}`} className="input" name="dni" inputMode="numeric" required={!known && phoneOk} defaultValue={profile?.dni} /></label>
          </div>
          {!phoneOk && !known && <p className="small">Empezá por tu celular: si ya compraste, completamos el resto solos.</p>}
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
                  <strong style={{ whiteSpace: "nowrap" }}>{priceLabel(m.price, t.freeShipping)}</strong>
                </label>
              ))}
              {isCordobaCapital(zip) && <p className="small">Estás en Córdoba capital: podés elegir la entrega coordinada por WhatsApp.</p>}
              {SHIPPING_IS_ESTIMATE && <p className="small">Costos de ejemplo según el peso del paquete y tu código postal, hasta conectar el cotizador del correo.</p>}
            </div>
          ) : <p className="small">Ingresá tu código postal para ver las formas de envío.</p>}

          {shipping && !cordoba && addressKnown && (
            <div className="co-found">
              <span>Lo mandamos a <strong>{[profile?.street, profile?.number, profile?.floor].filter(Boolean).join(" ")}</strong>, {profile?.city}, como la última vez.</span>
              <button type="button" className="linkbtn" onClick={() => setEditData(true)}>Cambiar</button>
            </div>
          )}
          {shipping && !cordoba && (
            <div className="fgrid" hidden={addressKnown}>
              <label className="field">Calle<input key={`s${profile?.phone}`} className="input" name="street" required autoComplete="address-line1" defaultValue={addressKnown ? profile?.street : undefined} /></label>
              <label className="field">Número<input key={`nu${profile?.phone}`} className="input" name="number" required defaultValue={addressKnown ? profile?.number : undefined} /></label>
              <label className="field">Piso y depto (opcional)<input key={`f${profile?.phone}`} className="input" name="floor" defaultValue={addressKnown ? profile?.floor : undefined} /></label>
              <label className="field">Ciudad<input key={`c${zip}${addressKnown}`} className="input" name="city" required autoComplete="address-level2" defaultValue={addressKnown ? profile?.city : guess.city} /></label>
              <label className="field">Provincia
                <select key={`p${zip}${addressKnown}`} className="input select" name="province" required defaultValue={(addressKnown ? profile?.province : guess.province) ?? ""}>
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
          <legend><span className="stepn">3</span> ¿Es para regalar?</legend>
          <label className="switch">
            <input type="checkbox" checked={gift} onChange={(e) => setGift(e.target.checked)} />
            <span>Sí, es un regalo</span>
          </label>
          {gift && (
            <div className="fgrid">
              <label className="field">¿Para quién es?<input className="input" name="giftTo" placeholder="Nombre de quien lo recibe" required /></label>
              <label className="field">Su celular (opcional)<input className="input" name="giftPhone" type="tel" placeholder="Para coordinar la entrega" /></label>
              <label className="field" style={{ gridColumn: "1 / -1" }}>Mensaje para la tarjeta
                <textarea className="input" rows={3} maxLength={300} value={note} onChange={(e) => { setNote(e.target.value); writeLS(NOTE_KEY, e.target.value); }} placeholder="Escribí tu dedicatoria. La imprimimos en la tarjeta Lino Jaz." />
                <span className="small">{note.length}/300</span>
              </label>
              <label className="field">¿Para cuándo lo querés?<input className="input" name="giftDate" type="date" /></label>
              <label className="row" style={{ gap: 10, fontSize: 14, alignSelf: "end", minHeight: 48 }}>
                <input type="checkbox" name="hidePrices" defaultChecked style={{ width: 20, height: 20, accentColor: "var(--oliva)" }} />
                No incluir precios en el paquete
              </label>
            </div>
          )}
        </fieldset>

        <fieldset className="step">
          <legend><span className="stepn">4</span> Pago</legend>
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
            {sending ? "Procesando…" : payment === "transferencia" ? `Confirmar pedido · ${formatPrice(grandTotal)}` : `Pagar ${formatPrice(grandTotal)} con Mercado Pago`}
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
        {t.ritualDiscount > 0 && <div className="row between"><span>Ritual completo{t.ritualSets > 1 ? ` ×${t.ritualSets}` : ""} (10%)</span><span>−{formatPrice(t.ritualDiscount)}</span></div>}
        {t.couponDiscount > 0 && <div className="row between"><span>Cupón {t.coupon}</span><span>−{formatPrice(t.couponDiscount)}</span></div>}
        {t.transferDiscount > 0 && <div className="row between"><span>10% transferencia</span><span>−{formatPrice(t.transferDiscount)}</span></div>}
        <div className="row between"><span>Envío</span><span>{chosen ? priceLabel(chosen.price, t.freeShipping) : t.freeShipping ? "Gratis" : "—"}</span></div>
        <div className="row between title" style={{ borderTop: "1px solid var(--line)", paddingTop: 12, fontSize: 20 }}><span>Total</span><span>{formatPrice(grandTotal)}</span></div>
        {gift && note && <p className="small">Tarjeta de regalo: «{note}»</p>}
        <ul className="co-trust small">
          <li>Pago protegido por Mercado Pago</li>
          <li>Cambios hasta 10 días hábiles</li>
          <li>Te avisamos cada paso por WhatsApp</li>
        </ul>
      </aside>
    </section>
  );
}
