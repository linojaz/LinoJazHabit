"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { productPhotos } from "@/lib/photos";
import { formatPrice, getStoreProduct, PROMOS, RITUAL_GROUPS, variantPrice, variantStock, type StoreProduct } from "@/lib/store";

// Piezas sugeridas para completar el ritual (se pueden cambiar en el carrito).
const DEFAULTS = { aroma: "367366851", spray: "367379075", base: "373079961" } as const;
type Group = keyof typeof DEFAULTS;

function groupOf(p: StoreProduct): Group | null {
  for (const g of Object.keys(RITUAL_GROUPS) as Group[]) if ((RITUAL_GROUPS[g] as readonly string[]).includes(p.kind)) return g;
  return null;
}

/** "Completá el ritual": aroma + home spray + bandeja con 10% OFF, agregados de una vez. */
export default function RitualBundle({ p }: { p: StoreProduct }) {
  const { add } = useCart();
  const own = groupOf(p);
  const pieces = (Object.keys(DEFAULTS) as Group[]).map((g) => (g === own ? p : getStoreProduct(DEFAULTS[g])!)).filter(Boolean);
  const [sel, setSel] = useState<Record<string, Record<string, string>>>(() =>
    Object.fromEntries(pieces.map((x) => [x.id, Object.fromEntries(x.options.map((o) => [o.name, o.values.find((v) => variantStock(x, { [o.name]: v }) !== 0) ?? o.values[0]]))])));
  const [done, setDone] = useState(false);
  if (!own) return null;

  const total = pieces.reduce((n, x) => n + variantPrice(x, sel[x.id]), 0);
  const off = Math.round(total * PROMOS.ritualOff);
  const out = pieces.some((x) => variantStock(x, sel[x.id]) === 0);

  function addAll() {
    pieces.forEach((x) => add({ sku: x.id, variant: x.options.length ? sel[x.id] : undefined }, 1));
    setDone(true);
    setTimeout(() => setDone(false), 2200);
  }

  return (
    <section className="wrap section-sm">
      <div className="ritual">
        <div className="stack" style={{ gap: 6 }}>
          <span className="eyebrow">Completá el ritual · {Math.round(PROMOS.ritualOff * 100)}% OFF</span>
          <h2>aroma, spray y bandeja, juntos</h2>
          <p className="small" style={{ fontSize: 15 }}>Llevando las tres piezas el descuento se aplica solo en el carrito.</p>
        </div>
        <div className="ritual-items">
          {pieces.map((x, i) => (
            <div key={x.id} className="ritual-item">
              {i > 0 && <span className="ritual-plus" aria-hidden="true">+</span>}
              <Link href={`/productos/${x.slug}`} className="ritual-img">{productPhotos(x.id)[0] && <img className="photo" src={productPhotos(x.id)[0]} alt="" loading="lazy" />}</Link>
              <Link href={`/productos/${x.slug}`} className="title ritual-name">{x.name}{x.id === p.id ? " (este)" : ""}</Link>
              <span className="small">{formatPrice(variantPrice(x, sel[x.id]))}</span>
              {x.options.map((o) => (
                <select key={o.name} className="input select ritual-select" aria-label={`${o.name} de ${x.name}`} value={sel[x.id][o.name]}
                  onChange={(e) => setSel({ ...sel, [x.id]: { ...sel[x.id], [o.name]: e.target.value } })}>
                  {o.values.map((v) => <option key={v} disabled={variantStock(x, { ...sel[x.id], [o.name]: v }) === 0}>{v}</option>)}
                </select>
              ))}
            </div>
          ))}
        </div>
        <div className="ritual-total">
          <span className="small"><s>{formatPrice(total)}</s></span>
          <span className="price" style={{ fontSize: 28 }}>{formatPrice(total - off)}</span>
          <span className="small">Ahorrás {formatPrice(off)}</span>
          <button className="btn btn-cta" disabled={out} onClick={addAll}>{out ? "Sin stock" : done ? "¡Agregado!" : "Agregar el ritual"}</button>
        </div>
      </div>
    </section>
  );
}
