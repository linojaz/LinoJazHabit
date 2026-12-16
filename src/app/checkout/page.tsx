"use client";

import { go } from "@/lib/nav";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart";
import { isCordobaCapital, priceLabel, ZIP_KEY } from "@/components/store/ShippingCalc";
import { packageFor, quoteShipping, SHIPPING_IS_ESTIMATE } from "@/lib/shipping";
import { encodeCart } from "@/lib/cart-link";
import { ABANDON_KEY, COUPON_KEY, DRAFT_KEY, findProfile, normPhone, NOTE_KEY, readLS, saveOrder, saveProfile, USER_KEY, writeLS, type Profile } from "@/lib/checkout-state";
import { computeTotals, type Payment } from "@/lib/pricing";
import { COUPONS, formatPrice, PROMOS, type ShippingId } from "@/lib/store";
import ProductArt from "@/components/ProductArt";
import { waLink } from "@/lib/contact";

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

const LOCK = <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>;
const SHIELD = <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 4 6v6c0 4.5 3.4 8.2 8 9 4.6-.8 8-4.5 8-9V6l-8-3Z" /><path d="m9 12 2 2 4-4" /></svg>;
const RETURN = <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg>;
const CHAT = <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a8 8 0 0 1-11.8 7L3 21l2-6A8 8 0 1 1 21 12Z" /></svg>;

/** Campo con etiqueta flotante: la etiqueta vive dentro del campo y sube al escribir. */
function F({ label, wide, hint, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; wide?: boolean; hint?: string }) {
  return (
    <label className={`fl${wide ? " fl-wide" : ""}`}>
      <input {...props} placeholder=" " />
      <span>{label}{props.required ? "" : " (opcional)"}</span>
      {hint && <small>{hint}</small>}
    </label>
  );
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
  const [couponOpen, setCouponOpen] = useState(false);
  const [couponMsg, setCouponMsg] = useState("");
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
      <section className="co-page"><div className="co-main stack">
        <h1 className="co-h1">No hay nada para pagar</h1>
        <div><Link className="btn" href="/tienda">Ver productos</Link></div>
      </div></section>
    );
  }

  function applyCoupon() {
    const code = coupon.trim().toUpperCase();
    if (COUPONS[code]) { writeLS(COUPON_KEY, code); setCouponMsg(`Aplicado: ${COUPONS[code].label}`); }
    else { setCouponMsg("Ese código no existe o ya venció."); }
  }

  const count = items.reduce((n, i) => n + i.qty, 0);
  const summary = (
    <>
      <ul className="co-items">
        {t.lines.map((l, i) => (
          <li key={i}>
            <span className="co-thumb">
              {l.img ? <img src={l.img} alt="" /> : <ProductArt kind={l.kind} tone={l.tone} label="" />}
              <b>{l.qty}</b>
            </span>
            <span className="co-item-name">{l.title}{l.detail && <small>{l.detail}</small>}{l.error && <small className="co-err">{l.error}</small>}</span>
            <span className="co-item-price">{formatPrice(l.unitPrice * l.qty)}</span>
          </li>
        ))}
      </ul>
      <div className="co-coupon">
        {couponOpen ? (
          <div className="co-coupon-row">
            <F label="Código de descuento" value={coupon} onChange={(e) => { setCoupon(e.target.value); setCouponMsg(""); }} style={{ textTransform: "uppercase" }} required />
            <button type="button" className="co-btn-sec" onClick={applyCoupon}>Aplicar</button>
          </div>
        ) : <button type="button" className="linkbtn" onClick={() => setCouponOpen(true)}>¿Tenés un código de descuento?</button>}
        {couponMsg && <span className="co-small" role="status">{couponMsg}</span>}
      </div>
      <dl className="co-totals">
        <div><dt>Subtotal · {count} {count === 1 ? "producto" : "productos"}</dt><dd>{formatPrice(t.subtotal)}</dd></div>
        {t.wholesaleDiscount > 0 && <div className="co-off"><dt>Descuento por cantidad</dt><dd>−{formatPrice(t.wholesaleDiscount)}</dd></div>}
        {t.ritualDiscount > 0 && <div className="co-off"><dt>Ritual completo{t.ritualSets > 1 ? ` ×${t.ritualSets}` : ""}</dt><dd>−{formatPrice(t.ritualDiscount)}</dd></div>}
        {t.couponDiscount > 0 && <div className="co-off"><dt>Cupón {t.coupon}</dt><dd>−{formatPrice(t.couponDiscount)}</dd></div>}
        {t.transferDiscount > 0 && <div className="co-off"><dt>10% por transferencia</dt><dd>−{formatPrice(t.transferDiscount)}</dd></div>}
        <div><dt>Envío</dt><dd>{chosen ? priceLabel(chosen.price, t.freeShipping) : t.freeShipping ? "Gratis" : <span className="co-small">Ingresá tu código postal</span>}</dd></div>
        <div className="co-grand"><dt>Total</dt><dd><small>ARS</small> {formatPrice(grandTotal)}</dd></div>
      </dl>
      {payment === "mercadopago" && <p className="co-small">Hasta {PROMOS.installments} cuotas sin interés de {formatPrice(grandTotal / PROMOS.installments)}</p>}
    </>
  );

  const payLabel = sending ? "Procesando…" : payment === "transferencia" ? `Confirmar pedido · ${formatPrice(grandTotal)}` : `Pagar ${formatPrice(grandTotal)}`;

  return (
    <section className="co-page">
      <form onSubmit={submit} onBlur={(e) => saveDraft(e.currentTarget)} className="co-main" noValidate={false}>
        <ol className="co-crumbs" aria-label="Pasos de la compra">
          <li><Link href="/carrito">Carrito</Link></li>
          <li aria-current="step">Datos y entrega</li>
          <li>Pago</li>
        </ol>

        <details className="co-mini">
          <summary><span>Ver resumen del pedido</span><strong>{formatPrice(grandTotal)}</strong></summary>
          <div className="co-mini-body">{summary}</div>
        </details>

        {quick && known && shipping && (cordoba || addressKnown) && (
          <div className="co-express">
            <span><strong>Pago rápido.</strong> Tus datos y la entrega quedan como la última vez{t.freeShipping ? ", con envío gratis" : ""}.</span>
            <button className="co-pay" type="submit" disabled={sending || t.errors.length > 0}>{LOCK} {payLabel}</button>
          </div>
        )}

        <section className="co-card">
          <h2 className="co-legend"><span className="co-num">1</span> Contacto</h2>
          <F label="Celular (WhatsApp)" name="phone" type="tel" inputMode="tel" autoComplete="tel" required wide value={phone} onChange={(e) => lookup(e.target.value)} autoFocus={!phone}
            hint={known ? undefined : "Código de área sin 0 ni 15. Ej.: 351 123 4567. Te avisamos cada paso por acá."} />
          {known && profile && (
            <div className="co-known" role="status">
              <span><strong>¡Hola, {profile.name.split(" ")[0]}!</strong> Usamos tus datos de la última compra.<small>{profile.email}{profile.dni ? ` · DNI ${profile.dni}` : ""}</small></span>
              <button type="button" className="linkbtn" onClick={() => setEditData(true)}>Editar</button>
            </div>
          )}
          <div className="co-grid" hidden={known || !phoneOk}>
            <F key={`n${profile?.phone}`} label="Nombre y apellido" name="name" autoComplete="name" required wide defaultValue={profile?.name} />
            <F key={`e${profile?.phone}`} label="Email" name="email" type="email" autoComplete="email" required defaultValue={profile?.email} hint="Te mandamos el comprobante." />
            <F key={`d${profile?.phone}`} label="DNI o CUIT" name="dni" inputMode="numeric" required={!known && phoneOk} defaultValue={profile?.dni} hint="Lo pide la factura." />
          </div>
          <label className="co-check">
            <input type="checkbox" name="whatsapp" defaultChecked />
            <span>Avisame por WhatsApp el estado del pedido y cuando se esté por terminar mi vela o difusor.</span>
          </label>
        </section>

        <section className="co-card">
          <h2 className="co-legend"><span className="co-num">2</span> Entrega</h2>
          <div className="co-grid">
            <F label="Código postal" name="zip" inputMode="numeric" autoComplete="postal-code" required maxLength={8} value={zip} onChange={(e) => { setZip(e.target.value); setShipping(""); }}
              hint={zipOk ? undefined : "4 números. Ej.: 5000"} />
            <a className="co-small co-zip-help" href="https://www.correoargentino.com.ar/formularios/cpa" target="_blank" rel="noreferrer">No sé mi código postal</a>
          </div>
          {zipOk ? (
            <div className="co-options" role="radiogroup" aria-label="Forma de envío">
              {options.map((m) => (
                <label key={m.id} className="co-opt">
                  <input type="radio" name="shipping" checked={shipping === m.id} onChange={() => setShipping(m.id)} />
                  <span className="co-opt-text"><strong>{m.group} · {m.label}</strong><small>{m.eta}</small></span>
                  <strong className="co-opt-price">{priceLabel(m.price, t.freeShipping)}</strong>
                </label>
              ))}
              {(isCordobaCapital(zip) || SHIPPING_IS_ESTIMATE) && (
                <p className="co-small">
                  {isCordobaCapital(zip) && "Estás en Córdoba capital: podés elegir la entrega coordinada por WhatsApp. "}
                  {SHIPPING_IS_ESTIMATE && "Costos de ejemplo según el peso del paquete, hasta conectar el cotizador del correo."}
                </p>
              )}
            </div>
          ) : null}

          {shipping && !cordoba && addressKnown && (
            <div className="co-known">
              <span>Enviamos a <strong>{[profile?.street, profile?.number, profile?.floor].filter(Boolean).join(" ")}</strong>, {profile?.city}<small>Como la última vez</small></span>
              <button type="button" className="linkbtn" onClick={() => setEditData(true)}>Editar</button>
            </div>
          )}
          {shipping && !cordoba && (
            <div className="co-grid co-grid-addr" hidden={addressKnown}>
              <F key={`s${profile?.phone}`} label="Calle" name="street" autoComplete="address-line1" required defaultValue={addressKnown ? profile?.street : undefined} />
              <F key={`nu${profile?.phone}`} label="Número" name="number" inputMode="numeric" required defaultValue={addressKnown ? profile?.number : undefined} />
              <F key={`f${profile?.phone}`} label="Piso / depto" name="floor" autoComplete="address-line2" defaultValue={addressKnown ? profile?.floor : undefined} />
              <F key={`c${zip}${addressKnown}`} label="Ciudad" name="city" autoComplete="address-level2" required defaultValue={addressKnown ? profile?.city : guess.city} />
              <label className="fl fl-select">
                <select key={`p${zip}${addressKnown}`} name="province" required defaultValue={(addressKnown ? profile?.province : guess.province) ?? ""}>
                  <option value="" disabled>Elegí</option>
                  {PROVINCIAS.map((p) => <option key={p}>{p}</option>)}
                </select>
                <span>Provincia</span>
              </label>
              {pickup && <p className="co-small fl-wide">Te avisamos por WhatsApp a qué sucursal llega y cuándo podés retirarlo.</p>}
            </div>
          )}
          {cordoba && <p className="co-note">Te escribimos por WhatsApp desde el número de Lino Jaz para pedirte la dirección y coordinar el día. Es seguro: somos la misma tienda.</p>}

          <label className="co-check">
            <input type="checkbox" checked={gift} onChange={(e) => setGift(e.target.checked)} />
            <span><strong>Es para regalar</strong> · agregamos tu mensaje en una tarjeta</span>
          </label>
          {gift && (
            <div className="co-grid co-gift">
              <F label="¿Para quién es?" name="giftTo" required />
              <F label="Su celular" name="giftPhone" type="tel" hint="Para coordinar la entrega." />
              <label className="fl fl-wide fl-area">
                <textarea rows={3} maxLength={300} value={note} placeholder=" " onChange={(e) => { setNote(e.target.value); writeLS(NOTE_KEY, e.target.value); }} />
                <span>Mensaje para la tarjeta (opcional)</span>
                <small>{note.length}/300</small>
              </label>
              <F label="¿Para cuándo?" name="giftDate" type="date" />
              <label className="co-check" style={{ alignSelf: "center" }}>
                <input type="checkbox" name="hidePrices" defaultChecked />
                <span>No incluir precios en el paquete</span>
              </label>
            </div>
          )}
        </section>

        <section className="co-card">
          <h2 className="co-legend"><span className="co-num">3</span> Pago</h2>
          <p className="co-small co-secure">{LOCK} Todas las transacciones son seguras y están cifradas.</p>
          <div className="co-options co-pay-options" role="radiogroup" aria-label="Medio de pago">
            <label className="co-opt">
              <input type="radio" name="payment" checked={payment === "mercadopago"} onChange={() => setPayment("mercadopago")} />
              <span className="co-opt-text"><strong>Mercado Pago</strong><small>Tarjetas de crédito y débito, dinero en cuenta, Pago Fácil y Rapipago</small></span>
              <span className="co-cards" aria-hidden="true"><i>VISA</i><i>MC</i><i>AMEX</i><i className="mp">MP</i></span>
            </label>
            {payment === "mercadopago" && <div className="co-opt-detail">Al tocar Pagar vas al sitio seguro de Mercado Pago y volvés acá. Hasta {PROMOS.installments} cuotas sin interés.</div>}
            <label className="co-opt">
              <input type="radio" name="payment" checked={payment === "transferencia"} onChange={() => setPayment("transferencia")} />
              <span className="co-opt-text"><strong>Transferencia bancaria</strong><small>Te mostramos el CBU al confirmar · 48 h para transferir</small></span>
              <span className="co-badge">10% OFF</span>
            </label>
          </div>
        </section>

        {error && <p role="alert" className="co-alert">{error}</p>}
        <button className="co-pay" type="submit" disabled={sending || t.errors.length > 0}>{LOCK} {payLabel}</button>
        <p className="co-small co-center">Al confirmar aceptás los <Link href="/pagina/cambios-y-devoluciones">términos de cambios y devoluciones</Link>. Tus datos se usan solo para tu pedido.</p>
        <div className="co-foot">
          <Link href="/carrito">‹ Volver al carrito</Link>
          <span>Pago procesado por Mercado Pago</span>
        </div>
      </form>

      <aside className="co-side" aria-label="Resumen del pedido">
        <div className="co-side-in">
          <h2 className="co-side-title">Tu pedido</h2>
          {summary}
          <ul className="co-trust">
            <li>{SHIELD}<span><strong>Compra protegida</strong> Pagás en el sitio seguro de Mercado Pago. No guardamos datos de tu tarjeta.</span></li>
            <li>{RETURN}<span><strong>Cambios simples</strong> Tenés 10 días hábiles para cambiar o devolver.</span></li>
            <li>{CHAT}<span><strong>Atención real</strong> ¿Dudas? <a href={waLink("Hola, tengo una consulta sobre mi compra")} target="_blank" rel="noreferrer">Escribinos por WhatsApp</a>.</span></li>
          </ul>
        </div>
      </aside>
    </section>
  );
}
