"use client";

import { go } from "@/lib/nav";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart";
import { formatARS, getProduct } from "@/lib/catalog";

// Mismas opciones que la tienda de Tiendanube. TODO: costos y cotizador de cada una.
const DELIVERIES = [
  { id: "correo", label: "Correo Argentino", note: "A domicilio o sucursal · costo a definir" },
  { id: "andreani", label: "Andreani", note: "A domicilio o sucursal · costo a definir" },
  { id: "cordoba", label: "Envío en Córdoba capital", note: "A domicilio en la ciudad · costo a definir" },
] as const;

export default function Checkout() {
  const { items } = useCart();
  const router = useRouter();
  const [delivery, setDelivery] = useState<"correo" | "andreani" | "cordoba">("correo");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sum = items.reduce((n, i) => n + (getProduct(i.sku)?.price ?? 0) * i.qty, 0);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const f = new FormData(e.currentTarget);
    setSending(true);
    if (process.env.NEXT_PUBLIC_STATIC_DEMO === "1") {
      // Prototipo estático: no hay servidor ni cobro.
      go(router, "/pago/exito/?demo=1&external_reference=DEMO-" + Date.now().toString(36).toUpperCase());
      return;
    }
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map(({ sku, aroma, aromas, label, qty }) => ({ sku, aroma, aromas, label, qty })),
          buyer: {
            name: f.get("name"), email: f.get("email"), phone: f.get("phone"),
            zip: f.get("zip"), address: f.get("address"), delivery,
            whatsappOptIn: f.get("whatsapp") === "on",
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "No pudimos iniciar el pago.");
      // data.redirect es la URL de Mercado Pago (externa) o, en modo demo, la página de pago aprobado.
      if (String(data.redirect).startsWith("/")) go(router, data.redirect);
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
        <div><Link className="btn" href="/habit">Volver a HABIT.</Link></div>
      </section>
    );
  }

  return (
    <section className="wrap section row" style={{ gap: 40, alignItems: "flex-start" }}>
      <form onSubmit={submit} className="stack" style={{ flex: "999 1 520px", gap: 20 }}>
        <h1>tus datos y la entrega</h1>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
          <label className="field">Nombre y apellido<input className="input" name="name" required autoComplete="name" /></label>
          <label className="field">Email<input className="input" name="email" type="email" required autoComplete="email" /></label>
          <label className="field">Celular (WhatsApp)<input className="input" name="phone" type="tel" required autoComplete="tel" placeholder="351 000 0000" /></label>
          <label className="field">Código postal<input className="input" name="zip" required autoComplete="postal-code" /></label>
        </div>

        <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
          <legend className="title" style={{ fontSize: 13, marginBottom: 10 }}>¿Cómo lo recibís?</legend>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 8 }}>
            {DELIVERIES.map((d) => (
              <button key={d.id} type="button" className="choice" aria-pressed={delivery === d.id} onClick={() => setDelivery(d.id)}>
                <strong>{d.label}</strong><small>{d.note}</small>
              </button>
            ))}
          </div>
        </fieldset>

        {delivery === "cordoba"
          ? <p className="small" style={{ fontSize: 14 }}>Te pedimos la dirección y la franja horaria por WhatsApp.</p>
          : <label className="field">Dirección de entrega<input className="input" name="address" required autoComplete="street-address" /></label>}

        <label className="row" style={{ gap: 10, alignItems: "flex-start", fontSize: 14 }}>
          <input type="checkbox" name="whatsapp" style={{ width: 20, height: 20, marginTop: 2, accentColor: "var(--oliva)" }} />
          Quiero que me escriban por WhatsApp cuando se esté por terminar mi vela o difusor.
        </label>

        {error && <p role="alert" style={{ color: "var(--oxido)", fontWeight: 600 }}>{error}</p>}
        <div className="row">
          <button className="btn btn-cta" type="submit" disabled={sending}>{sending ? "Te llevamos a Mercado Pago…" : "Ir a pagar con Mercado Pago"}</button>
          <Link href="/carrito" className="btn btn-ghost">Volver</Link>
        </div>
        <p className="small">Pagás con tarjeta de crédito, débito o dinero en cuenta en Mercado Pago. Cuando termines, volvés a la tienda.</p>
      </form>

      <aside className="sheet sheet-top pad stack" style={{ flex: "1 1 280px", gap: 12 }}>
        <span className="eyebrow">Resumen</span>
        {items.map((i) => {
          const p = getProduct(i.sku);
          return p ? (
            <div key={i.key} className="row" style={{ justifyContent: "space-between", fontSize: 14 }}>
              <span>{p.name} {p.size} × {i.qty}</span><span>{formatARS(p.price * i.qty)}</span>
            </div>
          ) : null;
        })}
        <div className="row" style={{ justifyContent: "space-between", fontSize: 14 }}>
          <span>Envío ({DELIVERIES.find((d) => d.id === delivery)?.label})</span><span>Se cobra aparte</span>
        </div>
        <div className="row title" style={{ justifyContent: "space-between", borderTop: "1px solid var(--line)", paddingTop: 12, fontSize: 18 }}>
          <span>Total</span><span>{formatARS(sum)}</span>
        </div>
      </aside>
    </section>
  );
}
