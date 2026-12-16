"use client";

import { useEffect, useState } from "react";
import { formatPrice, PROMOS } from "@/lib/store";
import { packageFor, quoteShipping, SHIPPING_IS_ESTIMATE, zoneFor } from "@/lib/shipping";

export const ZIP_KEY = "linojaz-cp";

/** Córdoba capital: códigos postales 5000 a 5025 (aprox.). */
export function isCordobaCapital(zip: string) {
  const n = Number(zip.replace(/\D/g, "").slice(0, 4));
  return n >= 5000 && n <= 5025;
}

export function priceLabel(price: number | null, free: boolean) {
  return price === null ? "A coordinar" : free ? "Gratis" : formatPrice(price);
}

export default function ShippingCalc({ subtotal, items, compact = false }: { subtotal: number; items: { sku: string; qty: number }[]; compact?: boolean }) {
  const [zip, setZip] = useState("");
  const [shown, setShown] = useState("");

  useEffect(() => {
    try {
      const z = localStorage.getItem(ZIP_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (z) { setZip(z); setShown(z); }
    } catch {}
  }, []);

  function calc(e: React.FormEvent) {
    e.preventDefault();
    const z = zip.replace(/\D/g, "").slice(0, 4);
    if (z.length !== 4) return;
    setShown(z);
    try { localStorage.setItem(ZIP_KEY, z); } catch {}
  }

  const free = subtotal >= PROMOS.freeShippingFrom;
  const pack = packageFor(items);
  return (
    <div className={compact ? "stack" : "sheet pad stack"} style={{ gap: 12 }}>
      <form onSubmit={calc} className="stack" style={{ gap: 8 }}>
        <label htmlFor="cp" className="title" style={{ fontSize: 14 }}>Calculá el envío</label>
        <div className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
          <input id="cp" className="input" inputMode="numeric" placeholder="Tu código postal" value={zip} onChange={(e) => setZip(e.target.value)} style={{ flex: 1, minWidth: 0 }} />
          <button className="btn btn-ghost" type="submit">Calcular</button>
        </div>
        <a className="small" href="https://www.correoargentino.com.ar/formularios/cpa" target="_blank" rel="noreferrer">No sé mi código postal</a>
      </form>
      {shown && (
        <ul className="ship-list" aria-live="polite">
          {quoteShipping(shown, pack).map((m) => (
            <li key={m.id}>
              <span><strong>{m.group}</strong> · {m.label}<br /><span className="small">{m.eta}</span></span>
              <span className="title" style={{ fontSize: 14, whiteSpace: "nowrap" }}>
                {free && m.price !== null && <s className="small" style={{ marginRight: 6 }}>{formatPrice(m.price)}</s>}
                {priceLabel(m.price, free)}
              </span>
            </li>
          ))}
        </ul>
      )}
      {shown && !zoneFor(shown) && <p className="small" role="alert">Revisá el código postal: son 4 números.</p>}
      {shown && <p className="small">Paquete de {pack.billKg.toLocaleString("es-AR")} kg{pack.volKg > pack.realKg ? " (por volumen)" : ""}.{!free && ` Te faltan ${formatPrice(PROMOS.freeShippingFrom - subtotal)} para el envío gratis.`}{SHIPPING_IS_ESTIMATE && " Costos de ejemplo hasta conectar el cotizador del correo."}</p>}
    </div>
  );
}
