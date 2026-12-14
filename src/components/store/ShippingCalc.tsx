"use client";

import { useEffect, useState } from "react";
import { formatPrice, PROMOS, SHIPPING_METHODS } from "@/lib/store";

export const ZIP_KEY = "linojaz-cp";

/** Córdoba capital: códigos postales 5000 a 5025 (aprox.). */
export function isCordobaCapital(zip: string) {
  const n = Number(zip.replace(/\D/g, "").slice(0, 4));
  return n >= 5000 && n <= 5025;
}

export function shippingOptions(zip: string) {
  return SHIPPING_METHODS.filter((m) => m.id !== "cordoba" || isCordobaCapital(zip));
}

export default function ShippingCalc({ subtotal, compact = false }: { subtotal: number; compact?: boolean }) {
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
          {shippingOptions(shown).map((m) => (
            <li key={m.id}>
              <span><strong>{m.group}</strong> · {m.label}<br /><span className="small">{m.eta}</span></span>
              <span className="title" style={{ fontSize: 14, whiteSpace: "nowrap" }}>{free ? "Gratis" : m.id === "cordoba" ? "A coordinar" : "A cotizar"}</span>
            </li>
          ))}
        </ul>
      )}
      {shown && !free && <p className="small">Te faltan {formatPrice(PROMOS.freeShippingFrom - subtotal)} para el envío gratis. Los costos de cada correo se conectan cuando integremos el cotizador.</p>}
    </div>
  );
}
