"use client";

import { go } from "@/lib/nav";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AROMAS, LABEL_MAX, PRODUCTS, formatARS, type Product } from "@/lib/catalog";
import { useCart } from "@/lib/cart";

type Mode = "envase" | "refill";

const TYPES = {
  envase: [
    { id: "air", label: "Difusor", note: "Envase con varillas", lines: ["air"] },
    { id: "fire", label: "Vela", note: "Envase de vidrio ámbar", lines: ["fire"] },
  ],
  refill: [
    { id: "air", label: "Difusor", note: "Refill listo para usar", lines: ["refill-air"] },
    { id: "fire", label: "Vela", note: "Recarga sólida con pabilo", lines: ["refill-fire"] },
  ],
} as const;

const FULL_PRICE: Record<string, number> = { "REFILL-AIR-125": 29900, "REFILL-AIR-210": 39900, "REFILL-FIRE-210": 45000 };

export default function Configurator({ mode, initialType = "air", initialAroma }: { mode: Mode; initialType?: string; initialAroma?: string }) {
  const router = useRouter();
  const { add } = useCart();
  const [type, setType] = useState(initialType === "fire" ? "fire" : "air");
  const t = TYPES[mode].find((x) => x.id === type)!;
  const options: Product[] = PRODUCTS.filter((p) => (t.lines as readonly string[]).includes(p.line));
  const [sku, setSku] = useState(options[0].sku);
  const product = options.find((p) => p.sku === sku) ?? options[0];
  const [aroma, setAroma] = useState(AROMAS.some((a) => a.id === initialAroma) ? initialAroma! : "01");
  const [label, setLabel] = useState("");
  const [qty, setQty] = useState(1);

  const pickType = (id: string) => {
    setType(id);
    const first = PRODUCTS.find((p) => (TYPES[mode].find((x) => x.id === id)!.lines as readonly string[]).includes(p.line));
    if (first) setSku(first.sku);
  };

  const saving = FULL_PRICE[product.sku] ? Math.round((1 - product.price / FULL_PRICE[product.sku]) * 100) : null;
  const aromaObj = AROMAS.find((a) => a.id === aroma)!;

  const addToCart = () => {
    add({ sku: product.sku, aroma, label: label.trim() || undefined }, qty);
    go(router, "/carrito");
  };

  return (
    <div className="stack" style={{ gap: 26 }}>
      <div className="row" style={{ alignItems: "baseline", gap: 12 }}>
        <span className="price" style={{ fontSize: 32 }}>{formatARS(product.price)}</span>
        <span className="small">Pagás con Mercado Pago</span>
        {saving !== null && <span className="small">· Ahorrás {saving}% frente a uno nuevo</span>}
      </div>

      <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
        <legend className="title" style={{ fontSize: 13, marginBottom: 12 }}>1. {mode === "refill" ? "¿Para qué envase es?" : "Elegí tu envase"}</legend>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
          {TYPES[mode].map((x) => (
            <button key={x.id} type="button" className="choice" aria-pressed={type === x.id} onClick={() => pickType(x.id)}>
              <strong>{x.label}</strong><small>{x.note}</small>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
        <legend className="title" style={{ fontSize: 13, marginBottom: 12 }}>2. Elegí tu aroma · <span style={{ color: "var(--muted)", fontWeight: 500 }}>N.º {aromaObj.id} {aromaObj.name}</span></legend>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }}>
          {AROMAS.map((a) => (
            <button key={a.id} type="button" className="choice" aria-pressed={aroma === a.id} onClick={() => setAroma(a.id)}>
              <strong style={{ fontSize: 20, letterSpacing: "-0.03em" }}>{a.id}</strong>
              <small style={{ fontFamily: "var(--font-title)", letterSpacing: "0.08em", fontSize: 12 }}>{a.name}</small>
            </button>
          ))}
        </div>
      </fieldset>

      {options.length > 1 && (
        <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
          <legend className="title" style={{ fontSize: 13, marginBottom: 12 }}>3. Elegí la capacidad</legend>
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`, gap: 8 }}>
            {options.map((p) => (
              <button key={p.sku} type="button" className="choice" aria-pressed={sku === p.sku} onClick={() => setSku(p.sku)}>
                <strong>{p.size}</strong><small>{formatARS(p.price)}</small>
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <label className="field">
        {options.length > 1 ? "4" : "3"}. Nombre para tu etiqueta <span style={{ fontWeight: 400, color: "var(--muted)" }}>(opcional)</span>
        <input className="input" maxLength={LABEL_MAX} value={label} onChange={(e) => setLabel(e.target.value.slice(0, LABEL_MAX))} placeholder="Ej.: Casa de Sofi" />
        <span className="small" style={{ fontFamily: "var(--font-text)", fontWeight: 400 }}>{label.length}/{LABEL_MAX} caracteres. Lo imprimimos tal cual.</span>
      </label>

      <div className="row" style={{ alignItems: "stretch" }}>
        <div className="row" style={{ border: "1px solid var(--carbon)", background: "var(--paper)", gap: 0 }}>
          <button type="button" aria-label="Restar uno" onClick={() => setQty(Math.max(1, qty - 1))} style={{ width: 48, height: 48, border: 0, background: "transparent", fontSize: 20, cursor: "pointer" }}>−</button>
          <span aria-live="polite" className="title" style={{ width: 36, textAlign: "center" }}>{qty}</span>
          <button type="button" aria-label="Sumar uno" onClick={() => setQty(Math.min(10, qty + 1))} style={{ width: 48, height: 48, border: 0, background: "transparent", fontSize: 20, cursor: "pointer" }}>+</button>
        </div>
        <button type="button" className="btn btn-cta" style={{ flex: "1 1 220px" }} onClick={addToCart} disabled={product.price <= 0}>
          Agregar al carrito · {formatARS(product.price * qty)}
        </button>
      </div>

      <p className="small">
        {mode === "refill"
          ? type === "air" ? "Solo para envases de difusor HABIT de la misma capacidad." : "Solo para el envase de vela HABIT de 210 g."
          : "El envase se queda con vos: después solo pedís el refill."}
      </p>
    </div>
  );
}
