"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import ProductArt, { swatch } from "@/components/ProductArt";
import ShippingCalc from "./ShippingCalc";
import { useCart } from "@/lib/cart";
import { formatPrice, PROMOS, variantPrice, variantStock, type StoreProduct } from "@/lib/store";
import { go } from "@/lib/nav";
import { productPhotos } from "@/lib/photos";
import { waLink } from "@/lib/contact";
import { useRouter } from "next/navigation";

/** IVA general (21%): por la Ley 27.743 de transparencia fiscal se muestra el precio sin impuestos nacionales. */
const IVA = 0.21;
export const RECENT_KEY = "linojaz-vistos";

type Crumb = { slug: string; name: string };

export default function ProductBuy({ p, crumbs }: { p: StoreProduct; crumbs: Crumb[] }) {
  const { add, items } = useCart();
  const router = useRouter();
  const photos = productPhotos(p.id);
  const [view, setView] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [sel, setSel] = useState<Record<string, string>>(() =>
    Object.fromEntries(p.options.map((o) => [o.name, o.values.find((v) => variantStock(p, { [o.name]: v }) !== 0) ?? o.values[0]])));
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState<"" | "adding" | "done">("");
  const [copied, setCopied] = useState(false);
  const [stickyBar, setStickyBar] = useState(false);
  const buyRef = useRef<HTMLDivElement>(null);
  const [shareUrl, setShareUrl] = useState("");

  const price = variantPrice(p, sel);
  const stock = variantStock(p, sel);
  const out = stock === 0;
  const inCart = items.some((it) => it.sku === p.id);
  const color = useMemo(() => {
    const o = p.options.find((x) => /color|textil/i.test(x.name));
    return o ? swatch(sel[o.name] ?? "") ?? undefined : undefined;
  }, [p, sel]);
  const count = photos.length || 3;

  // Guarda el producto en "vistos recientemente".
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShareUrl(location.href);
    try {
      const prev: string[] = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
      localStorage.setItem(RECENT_KEY, JSON.stringify([p.id, ...prev.filter((x) => x !== p.id)].slice(0, 12)));
    } catch {}
  }, [p.id]);

  // Barra fija de compra cuando el botón principal sale de la pantalla.
  useEffect(() => {
    const el = buyRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setStickyBar(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Cerrar zoom / medios de pago con Escape.
  useEffect(() => {
    if (!zoom && !payOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setZoom(false); setPayOpen(false); }
      if (zoom && e.key === "ArrowRight") setView((v) => (v + 1) % count);
      if (zoom && e.key === "ArrowLeft") setView((v) => (v - 1 + count) % count);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [zoom, payOpen, count]);

  function addToCart(buyNow = false) {
    if (out || price <= 0) return;
    setAdding("adding");
    add({ sku: p.id, variant: p.options.length ? sel : undefined }, qty);
    setTimeout(() => setAdding("done"), 250);
    setTimeout(() => setAdding(""), 2200);
    if (buyNow) go(router, "/checkout");
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  const main = photos.length
    ? <img className="photo" src={photos[Math.min(view, photos.length - 1)]} alt={`${p.name}, foto ${view + 1} de ${photos.length}`} />
    : <ProductArt kind={p.kind} tone={p.tone} color={color} label={p.name} view={view} />;

  return (
    <div className="pdp">
      {/* ---------- Columna izquierda: fotos ---------- */}
      <div className="pdp-gallery">
        {count > 1 && (
          <div className="pdp-thumbs" role="tablist" aria-label="Fotos del producto">
            {Array.from({ length: count }, (_, v) => (
              <button key={v} role="tab" aria-selected={view === v} aria-label={`Foto ${v + 1}`} onClick={() => setView(v)}>
                {photos.length ? <img className="photo" src={photos[v]} alt="" loading="lazy" /> : <ProductArt kind={p.kind} tone={p.tone} color={color} view={v} label="" />}
              </button>
            ))}
          </div>
        )}
        <div className="pdp-main">
          <button type="button" className="pdp-zoom" onClick={() => setZoom(true)} aria-label="Ampliar foto">{main}</button>
          {count > 1 && (
            <>
              <button type="button" className="pdp-arrow prev" aria-label="Foto anterior" onClick={() => setView((view - 1 + count) % count)}>‹</button>
              <button type="button" className="pdp-arrow next" aria-label="Foto siguiente" onClick={() => setView((view + 1) % count)}>›</button>
              <div className="pdp-dots" aria-hidden="true">{Array.from({ length: count }, (_, v) => <span key={v} className={v === view ? "on" : ""} />)}</div>
            </>
          )}
          <div className="pcard-badges">
            {out && <span className="badge">Sin stock</span>}
            {p.cats.includes("navidad") && <span className="badge badge-cta">Navidad</span>}
          </div>
        </div>
        {!photos.length && <p className="small">Ilustración provisoria: este producto no tiene fotos todavía.</p>}
      </div>

      {/* ---------- Columna derecha: compra + descripción ---------- */}
      <div className="pdp-info">
        <nav aria-label="Migas de pan" className="crumbs crumbs-in">
          <Link href="/">Inicio</Link>
          {crumbs.map((c) => <span key={c.slug}> / <Link href={c.slug === "tienda" ? "/tienda" : `/categoria/${c.slug}`}>{c.name}</Link></span>)}
        </nav>
        <h1 className="pdp-title">{p.name}</h1>

        {price > 0 ? (
          <div className="pdp-prices">
            <span className="price pdp-price">{formatPrice(price)}</span>
            <span className="small">Precio sin impuestos nacionales {formatPrice(price / (1 + IVA))}</span>
            <span className="pdp-transfer"><strong>{formatPrice(price * (1 - PROMOS.transferOff))}</strong> con transferencia <span className="badge badge-ok">{Math.round(PROMOS.transferOff * 100)}% OFF</span></span>
            <span><strong>{PROMOS.installments} cuotas sin interés</strong> de {formatPrice(price / PROMOS.installments)}</span>
            <button type="button" className="linkbtn" style={{ alignSelf: "flex-start" }} onClick={() => setPayOpen(true)}>Ver medios de pago</button>
            {price >= PROMOS.freeShippingFrom
              ? <span className="tag-ok">Envío gratis</span>
              : <span className="pdp-ship">Envío gratis superando los {formatPrice(PROMOS.freeShippingFrom)}</span>}
          </div>
        ) : (
          <span className="price pdp-price">A consultar</span>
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
        {stock !== null && stock > 0 && stock <= 5 && <p className="notice">¡Quedan {stock === 1 ? "solo 1" : `solo ${stock}`} en stock!</p>}

        <div ref={buyRef} className="stack" style={{ gap: 10 }}>
          {price > 0 ? (
            <>
              <div className="pdp-buy">
                <div className="qty" aria-label="Cantidad">
                  <button type="button" aria-label="Restar uno" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
                  <input aria-label="Cantidad" inputMode="numeric" value={qty} onChange={(e) => setQty(Math.max(1, Math.min(stock ?? 99, Number(e.target.value.replace(/\D/g, "")) || 1)))} />
                  <button type="button" aria-label="Sumar uno" onClick={() => setQty(Math.min(stock ?? 99, qty + 1))}>+</button>
                </div>
                <button className="btn btn-cta" disabled={out || adding === "adding"} onClick={() => addToCart()}>
                  {out ? "Sin stock" : adding === "adding" ? "Agregando…" : adding === "done" ? "¡Listo!" : "Agregar al carrito"}
                </button>
              </div>
              {!out && <button className="btn btn-ghost" onClick={() => addToCart(true)}>Comprar ahora</button>}
              {inCart && <p className="small" role="status">Ya agregaste este producto. <Link href="/carrito">Ver carrito</Link></p>}
            </>
          ) : (
            <a className="btn btn-cta" href={waLink(`Hola! Quiero consultar por ${p.name}`)} target="_blank" rel="noreferrer">Consultar por WhatsApp</a>
          )}
        </div>

        <ShippingCalc subtotal={price * qty} />

        <ul className="pdp-trust">
          <li><strong>Compra protegida</strong> Pagás con Mercado Pago o transferencia y tus datos están cuidados.</li>
          <li><strong>Listo para regalar</strong> Llega en caja Lino Jaz con tarjeta.</li>
          <li><strong>Cambios</strong> Hasta 10 días hábiles desde que lo recibís. <Link href="/pagina/cambios-y-devoluciones">Ver política</Link></li>
        </ul>

        {/* Descripción al lateral, como en Tiendanube */}
        <div className="pdp-desc">
          <h2 className="pdp-h">Descripción</h2>
          {p.tagline && <p style={{ fontStyle: "italic" }}>{p.tagline}</p>}
          {p.desc.map((d, i) => <p key={i}>{d}</p>)}
          {p.details && <ul>{p.details.map((d) => <li key={d}>{d}</li>)}</ul>}
          {p.care && <p><strong>Cuidados:</strong> {p.care}</p>}
        </div>

        {p.wholesale && (
          <details className="acc">
            <summary>Descuentos por cantidad (mayoristas y empresas)</summary>
            <table className="mini">
              <tbody>
                {PROMOS.wholesale.map((w) => (
                  <tr key={w.from}><td>Desde {w.from} unidades</td><td><strong>{Math.round(w.off * 100)}% OFF</strong></td></tr>
                ))}
              </tbody>
            </table>
            <p className="small">Se aplica solo en el carrito. Podés combinar productos y fragancias de aromas y gift sets. No se acumula con otras promociones.</p>
          </details>
        )}

        <div className="pdp-share">
          <span className="small">Compartir:</span>
          <a href={`https://wa.me/?text=${encodeURIComponent(`${p.name} ${shareUrl}`)}`} target="_blank" rel="noreferrer">WhatsApp</a>
          <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noreferrer">Facebook</a>
          <a href={`https://pinterest.com/pin/create/button/?url=${encodeURIComponent(shareUrl)}&description=${encodeURIComponent(p.name)}`} target="_blank" rel="noreferrer">Pinterest</a>
          <button className="linkbtn" onClick={copyLink}>{copied ? "Link copiado" : "Copiar link"}</button>
        </div>
      </div>

      {/* ---------- Zoom de fotos ---------- */}
      {zoom && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={`Fotos de ${p.name}`} onClick={() => setZoom(false)}>
          <div className="lightbox-img" onClick={(e) => e.stopPropagation()}>{main}</div>
          {count > 1 && (
            <>
              <button className="pdp-arrow prev" aria-label="Foto anterior" onClick={(e) => { e.stopPropagation(); setView((view - 1 + count) % count); }}>‹</button>
              <button className="pdp-arrow next" aria-label="Foto siguiente" onClick={(e) => { e.stopPropagation(); setView((view + 1) % count); }}>›</button>
            </>
          )}
          <button className="lightbox-close" aria-label="Cerrar" onClick={() => setZoom(false)}>×</button>
        </div>
      )}

      {/* ---------- Medios de pago ---------- */}
      {payOpen && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Medios de pago" onClick={() => setPayOpen(false)}>
          <div className="paybox sheet pad stack" style={{ gap: 14 }} onClick={(e) => e.stopPropagation()}>
            <div className="row between"><h2 style={{ fontSize: 24 }}>medios de pago</h2><button className="linkbtn" onClick={() => setPayOpen(false)}>Cerrar</button></div>
            <div className="stack" style={{ gap: 6 }}>
              <strong className="title" style={{ fontSize: 15 }}>Tarjetas de crédito · Mercado Pago</strong>
              <table className="mini">
                <tbody>
                  {[1, 2, 3].map((n) => (
                    <tr key={n}><td>{n} {n === 1 ? "cuota" : "cuotas"} sin interés</td><td><strong>{formatPrice(price / n)}</strong>{n > 1 ? " c/u" : ""}</td></tr>
                  ))}
                </tbody>
              </table>
              <span className="small">Visa, Mastercard, American Express, Naranja, Cabal y más.</span>
            </div>
            <div className="stack" style={{ gap: 4 }}>
              <strong className="title" style={{ fontSize: 15 }}>Transferencia bancaria · {Math.round(PROMOS.transferOff * 100)}% OFF</strong>
              <span>Pagás {formatPrice(price * (1 - PROMOS.transferOff))}. Te pasamos los datos al confirmar el pedido.</span>
            </div>
            <div className="stack" style={{ gap: 4 }}>
              <strong className="title" style={{ fontSize: 15 }}>Débito, dinero en cuenta y efectivo</strong>
              <span>Tarjeta de débito, dinero en cuenta de Mercado Pago, Pago Fácil o Rapipago.</span>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Barra de compra fija ---------- */}
      {stickyBar && price > 0 && !out && (
        <div className="pdp-sticky" role="region" aria-label="Comprar">
          <div className="wrap row between" style={{ gap: 12 }}>
            <div className="row" style={{ gap: 12, minWidth: 0 }}>
              {photos[0] && <img className="photo" src={photos[0]} alt="" style={{ width: 48, height: 48 }} />}
              <div className="stack" style={{ gap: 0, minWidth: 0 }}>
                <strong className="title pdp-sticky-name">{p.name}</strong>
                <span className="small">{formatPrice(price)}</span>
              </div>
            </div>
            <button className="btn btn-cta btn-sm" onClick={() => addToCart()}>{adding === "done" ? "¡Listo!" : "Agregar al carrito"}</button>
          </div>
        </div>
      )}
    </div>
  );
}
