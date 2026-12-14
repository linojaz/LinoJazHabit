"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import ProductArt, { swatch } from "@/components/ProductArt";
import ShippingCalc from "./ShippingCalc";
import { useCart } from "@/lib/cart";
import { formatPrice, PROMOS, variantPrice, variantStock, type StoreProduct } from "@/lib/store";
import { go } from "@/lib/nav";
import { productPhotos } from "@/lib/photos";
import { useRouter } from "next/navigation";

export default function ProductBuy({ p }: { p: StoreProduct }) {
  const { add } = useCart();
  const router = useRouter();
  const [view, setView] = useState(0);
  const [sel, setSel] = useState<Record<string, string>>(() =>
    Object.fromEntries(p.options.map((o) => [o.name, o.values.find((v) => variantStock(p, { [o.name]: v }) !== 0) ?? o.values[0]])));
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [copied, setCopied] = useState(false);

  const photos = productPhotos(p.id);
  const price = variantPrice(p, sel);
  const stock = variantStock(p, sel);
  const out = stock === 0;
  const color = useMemo(() => {
    const o = p.options.find((x) => /color|textil/i.test(x.name));
    return o ? swatch(sel[o.name] ?? "") ?? undefined : undefined;
  }, [p, sel]);

  function addToCart(buyNow = false) {
    if (out || price <= 0) return;
    add({ sku: p.id, variant: p.options.length ? sel : undefined }, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
    if (buyNow) go(router, "/checkout");
  }

  async function share() {
    try {
      await navigator.clipboard.writeText(location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  return (
    <div className="pdp">
      <div className="pdp-gallery">
        {photos.length ? (
          <>
            <div className="pdp-main"><img className="photo" src={photos[Math.min(view, photos.length - 1)]} alt={`${p.name}, foto ${view + 1}`} /></div>
            {photos.length > 1 && (
              <div className="pdp-thumbs" role="tablist" aria-label="Fotos del producto">
                {photos.map((src, v) => (
                  <button key={src} role="tab" aria-selected={view === v} aria-label={`Foto ${v + 1}`} onClick={() => setView(v)}>
                    <img className="photo" src={src} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="pdp-main"><ProductArt kind={p.kind} tone={p.tone} color={color} label={p.name} view={view} /></div>
            <div className="pdp-thumbs" role="tablist" aria-label="Fotos del producto">
              {[0, 1, 2].map((v) => (
                <button key={v} role="tab" aria-selected={view === v} aria-label={`Foto ${v + 1}`} onClick={() => setView(v)}>
                  <ProductArt kind={p.kind} tone={p.tone} color={color} view={v} label="" />
                </button>
              ))}
            </div>
            <p className="small">Ilustración provisoria: este producto no tiene fotos todavía.</p>
          </>
        )}
      </div>

      <div className="pdp-info stack" style={{ gap: 18 }}>
        <h1 className="pdp-title">{p.name}</h1>
        {p.tagline && <p className="lede" style={{ fontStyle: "italic" }}>{p.tagline}</p>}

        {price > 0 ? (
          <div className="stack" style={{ gap: 4 }}>
            <span className="price" style={{ fontSize: 30 }}>{formatPrice(price)}</span>
            <span><strong>{formatPrice(price * (1 - PROMOS.transferOff))}</strong> pagando con transferencia (10% off)</span>
            <span className="small" style={{ fontSize: 14 }}>{PROMOS.installments} cuotas sin interés de {formatPrice(price / PROMOS.installments)}</span>
            {price < PROMOS.freeShippingFrom
              ? <span className="small" style={{ fontSize: 14 }}>Envío gratis superando los {formatPrice(PROMOS.freeShippingFrom)}</span>
              : <span className="tag-ok">Envío gratis</span>}
          </div>
        ) : (
          <span className="price">A consultar</span>
        )}

        {p.options.map((o) => (
          <fieldset key={o.name} className="opt">
            <legend>{o.name}: <strong>{sel[o.name]}</strong></legend>
            <div className="row" style={{ gap: 8 }}>
              {o.values.map((v) => {
                const st = variantStock(p, { ...sel, [o.name]: v });
                const sw = /color|textil/i.test(o.name) ? swatch(v) : null;
                return (
                  <button key={v} type="button" className="chip" aria-pressed={sel[o.name] === v} disabled={st === 0}
                    title={st === 0 ? "Sin stock" : v} onClick={() => setSel({ ...sel, [o.name]: v })}>
                    {sw && <span className="dot" style={{ background: sw }} />}{v}{st === 0 ? " · sin stock" : ""}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}

        {p.madeToOrder && <p className="notice">Hecho a pedido · {p.madeToOrder}</p>}
        {stock !== null && stock > 0 && stock <= 3 && <p className="notice">¡Quedan {stock === 1 ? "solo 1" : `solo ${stock}`}!</p>}

        {price > 0 ? (
          <div className="row" style={{ gap: 10, alignItems: "stretch" }}>
            <div className="qty" aria-label="Cantidad">
              <button type="button" aria-label="Restar uno" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
              <input aria-label="Cantidad" inputMode="numeric" value={qty} onChange={(e) => setQty(Math.max(1, Math.min(stock ?? 99, Number(e.target.value.replace(/\D/g, "")) || 1)))} />
              <button type="button" aria-label="Sumar uno" onClick={() => setQty(Math.min(stock ?? 99, qty + 1))}>+</button>
            </div>
            <button className="btn btn-cta" style={{ flex: "1 1 200px" }} disabled={out} onClick={() => addToCart()}>
              {out ? "Sin stock" : added ? "¡Agregado!" : "Agregar al carrito"}
            </button>
            {!out && <button className="btn btn-ghost" style={{ flex: "1 1 140px" }} onClick={() => addToCart(true)}>Comprar ahora</button>}
          </div>
        ) : (
          <Link className="btn btn-cta" href="/pagina/contacto">Consultar</Link>
        )}

        {p.wholesale && (
          <details className="acc">
            <summary>Descuentos por cantidad (mayoristas y empresas)</summary>
            <table className="mini">
              <tbody>
                {[...PROMOS.wholesale].reverse().map((w) => (
                  <tr key={w.from}><td>Desde {w.from} unidades</td><td><strong>{Math.round(w.off * 100)}% OFF</strong></td></tr>
                ))}
              </tbody>
            </table>
            <p className="small">Se aplica solo en el carrito. Podés combinar productos y fragancias de aromas y gift sets. No se acumula con otras promociones.</p>
          </details>
        )}

        <ShippingCalc subtotal={price * qty} />

        <details className="acc">
          <summary>Medios de pago</summary>
          <ul className="small" style={{ fontSize: 14, margin: 0, paddingLeft: 18 }}>
            <li>Tarjetas de crédito: {PROMOS.installments} cuotas sin interés.</li>
            <li>Tarjetas de débito y dinero en cuenta de Mercado Pago.</li>
            <li>Transferencia bancaria: 10% de descuento.</li>
            <li>Efectivo en Pago Fácil o Rapipago.</li>
          </ul>
        </details>

        <div className="row" style={{ gap: 8 }}>
          <span className="small">Compartir:</span>
          <a className="linkbtn" href={`https://wa.me/?text=${encodeURIComponent(p.name)}`} target="_blank" rel="noreferrer">WhatsApp</a>
          <button className="linkbtn" onClick={share}>{copied ? "Link copiado" : "Copiar link"}</button>
        </div>
      </div>
    </div>
  );
}
