"use client";

// Guía de aromas: cada tarjeta abre un pop-up con la descripción del aroma y los productos que lo llevan.
import Link from "next/link";
import { useEffect, useState } from "react";
import ProductCard from "./ProductCard";
import type { StoreProduct } from "@/lib/store";

export type AromaInfo = {
  slug: string; name: string; family: string; mood: string; candle: string;
  desc: string[]; photo?: string; products: StoreProduct[];
};

export default function AromaGuide({ aromas }: { aromas: AromaInfo[] }) {
  const [open, setOpen] = useState<AromaInfo | null>(null);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => { removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      <div className="aroma-grid">
        {aromas.map((a) => (
          <button key={a.slug} type="button" className="aroma-card" onClick={() => setOpen(a)} aria-haspopup="dialog">
            {a.photo && <span className="aroma-card-img"><img className="photo" src={a.photo} alt="" loading="lazy" /></span>}
            <span className="aroma-card-body">
              <span className="eyebrow">{a.family}</span>
              <strong className="title" style={{ fontSize: 22 }}>{a.name}</strong>
              {a.mood && <span style={{ fontStyle: "italic" }}>{a.mood}</span>}
              <span className="small" style={{ color: "var(--oliva)" }}>Conocé el aroma · {a.products.length} {a.products.length === 1 ? "producto" : "productos"} →</span>
            </span>
          </button>
        ))}
        <div className="sheet pad stack" style={{ gap: 8, background: "var(--oliva)", color: "var(--hueso)" }}>
          <strong className="title" style={{ fontSize: 22 }}>¿no sabés cuál elegir?</strong>
          <span>Hacé el test de HABIT. y te sugerimos tres aromas para probar en casa.</span>
          <Link href="/habit/test" style={{ color: "var(--hueso)", fontWeight: 700 }}>Hacer el test →</Link>
        </div>
      </div>

      {open && (
        <div className="aroma-modal-bg" onClick={() => setOpen(null)}>
          <div className="aroma-modal" role="dialog" aria-modal="true" aria-label={`Aroma ${open.name}`} onClick={(e) => e.stopPropagation()}>
            <button className="aroma-close" aria-label="Cerrar" onClick={() => setOpen(null)} autoFocus>✕</button>
            <div className="aroma-modal-top">
              {open.photo && <div className="aroma-modal-img"><img className="photo" src={open.photo} alt={`Vela ${open.candle}`} /></div>}
              <div className="stack" style={{ gap: 12 }}>
                <span className="eyebrow">{open.family}</span>
                <h2 style={{ fontSize: "clamp(34px, 5vw, 52px)" }}>{open.name.toLowerCase()}</h2>
                {open.mood && <p className="lede" style={{ fontStyle: "italic", margin: 0 }}>{open.mood}</p>}
                {open.desc.length ? open.desc.map((d, i) => <p key={i} style={{ margin: 0 }}>{d}</p>)
                  : <p className="small" style={{ margin: 0 }}>Descripción a completar por Lino Jaz.</p>}
                {open.candle && <span className="small">En la línea de velas se llama <strong>{open.candle}</strong>.</span>}
              </div>
            </div>
            <div className="stack" style={{ gap: 16 }}>
              <div className="row between">
                <h3 style={{ fontSize: 22, margin: 0 }}>productos con {open.name}</h3>
                <Link className="small" href={`/categoria/${open.slug}`}>Ver todos →</Link>
              </div>
              {open.products.length ? (
                <div className="aroma-products">{open.products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
              ) : <p className="small">Pronto vas a encontrar productos con este aroma.</p>}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

