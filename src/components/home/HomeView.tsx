"use client";

// Portada armada con el diseño editable del panel (/admin).
import Link from "next/link";
import ProductArt from "@/components/ProductArt";
import ProductCard from "@/components/store/ProductCard";
import { asset, productPhotos } from "@/lib/photos";
import { useSiteConfig, type SectionId } from "@/lib/site-config";
import { AROMA_LIBRARY, formatPrice, getStoreProduct, inCategory } from "@/lib/store";

const TILES = [
  { slug: "aromas", name: "Aromas", line: "Velas de soja, difusores y home sprays", img: "/fotos/367376357-3.webp" },
  { slug: "gift-sets", name: "Gift sets", line: "Listos para regalar", img: "/fotos/375341727-4.webp" },
  { slug: "textiles", name: "Textiles", line: "Mantas Piano Piano", img: "/fotos/367437785-2.webp" },
  { slug: "cesteria-nordica", name: "Cestería nórdica", line: "Para la mesa y el orden", img: "/fotos/383368269-2.webp" },
  { slug: "home", name: "Home", line: "Objetos hechos a mano en Córdoba", img: "/fotos/367446688-1.webp" },
];

export default function HomeView() {
  const cfg = useSiteConfig();
  const top = inCategory("los-mas-elegidos").slice(0, 8);
  const feat = getStoreProduct(cfg.feature.productId);
  const featImg = cfg.feature.image || (feat ? productPhotos(feat.id)[0] : "");

  const blocks: Record<SectionId, React.ReactNode> = {
    perks: (
      <section className="perks">
        <div className="wrap perks-grid">
          {cfg.perks.filter((p) => p.t).map((p, i) => <div key={i} className="stack" style={{ gap: 2 }}><strong className="title" style={{ fontSize: 15 }}>{p.t}</strong><span className="small">{p.s}</span></div>)}
        </div>
      </section>
    ),
    cats: (
      <section className="wrap section-sm stack" style={{ gap: 24 }}>
        <div className="row between"><h2>{cfg.cats.title}</h2><Link href="/tienda">Ver toda la tienda →</Link></div>
        <div className="tiles">
          {TILES.map((c) => (
            <Link key={c.slug} href={`/categoria/${c.slug}`} className="tile">
              <div className="tile-img"><img className="photo" src={asset(c.img)} alt="" loading="lazy" /></div>
              <strong className="title" style={{ fontSize: 18 }}>{c.name.toLowerCase()}</strong>
              <span className="small">{c.line}</span>
            </Link>
          ))}
        </div>
      </section>
    ),
    top: (
      <section className="wrap section-sm stack" style={{ gap: 24 }}>
        <div className="row between"><h2>{cfg.top.title}</h2><Link href="/categoria/los-mas-elegidos">Ver todos →</Link></div>
        <div className="pgrid">{top.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>
    ),
    feature: feat ? (
      <section className="navidad">
        <div className="wrap hero-grid" style={{ paddingTop: 56, paddingBottom: 56 }}>
          <div className="hero-art">{featImg ? <img className="photo" src={asset(featImg)} alt={feat.name} loading="lazy" /> : <ProductArt kind={feat.kind} tone={feat.tone} label={feat.name} />}</div>
          <div className="stack" style={{ gap: 16 }}>
            {cfg.feature.eyebrow && <span className="eyebrow" style={{ color: "var(--tint)" }}>{cfg.feature.eyebrow}</span>}
            <h2 style={{ fontSize: "clamp(32px, 4vw, 48px)" }}>{cfg.feature.title}</h2>
            <p>{cfg.feature.text}</p>
            <div className="row"><Link className="btn btn-light" href={`/productos/${feat.slug}`}>{cfg.feature.button} · {formatPrice(feat.price)}</Link></div>
          </div>
        </div>
      </section>
    ) : null,
    aromas: (
      <section className="wrap section-sm stack" style={{ gap: 24 }}>
        <div className="row between"><h2>{cfg.aromas.title}</h2><Link href="/pagina/guia-de-aromas">Ver la guía →</Link></div>
        <div className="aroma-strip">
          {AROMA_LIBRARY.map((a) => (
            <Link key={a.slug} href={`/categoria/${a.slug}`} className="aroma-chip">
              <strong className="title">{a.name}</strong>
              <span className="small">{a.mood || a.family}</span>
            </Link>
          ))}
        </div>
      </section>
    ),
    habit: (
      <section className="dark">
        <div className="wrap hero-grid" style={{ paddingTop: 64, paddingBottom: 64 }}>
          <div className="stack" style={{ gap: 14 }}>
            <div className="title" style={{ fontSize: 72, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 0.9 }}>habit.</div>
            <span className="mark" style={{ fontSize: 12 }}>by Lino Jaz</span>
            <h2>{cfg.habit.title}</h2>
            <p className="lede">{cfg.habit.text}</p>
            <div className="row"><Link className="btn btn-cta" href="/habit/test">Hacé el test de aromas</Link><Link className="btn btn-light" href="/habit">Conocé HABIT.</Link></div>
          </div>
          <div className="hero-art"><ProductArt kind="difusor" tone="#4a5440" view={2} label="Difusor HABIT" /></div>
        </div>
      </section>
    ),
    empresas: (
      <section className="wrap section-sm">
        <div className="sheet pad row between" style={{ gap: 20 }}>
          <div className="stack" style={{ gap: 6, flex: "1 1 420px" }}>
            <span className="eyebrow">{cfg.empresas.eyebrow}</span>
            <h2 style={{ fontSize: 28 }}>{cfg.empresas.title}</h2>
            <p>{cfg.empresas.text}</p>
          </div>
          <Link className="btn" href="/pagina/mayoristas">{cfg.empresas.button}</Link>
        </div>
      </section>
    ),
  };

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="stack" style={{ gap: 20 }}>
            {cfg.hero.eyebrow && <span className="eyebrow">{cfg.hero.eyebrow}</span>}
            <h1 className="hero-title">{cfg.hero.title}</h1>
            <p className="lede">{cfg.hero.text}</p>
            <div className="row">
              {cfg.hero.cta1.label && <Link className="btn btn-cta" href={cfg.hero.cta1.href || "/tienda"}>{cfg.hero.cta1.label}</Link>}
              {cfg.hero.cta2.label && <Link className="btn btn-ghost" href={cfg.hero.cta2.href || "/tienda"}>{cfg.hero.cta2.label}</Link>}
            </div>
          </div>
          <div className="hero-art"><img className="photo" src={asset(cfg.hero.image)} alt="" /></div>
        </div>
      </section>
      {cfg.sections.filter((s) => s.visible).map((s) => <div key={s.id} data-section={s.id}>{blocks[s.id]}</div>)}
    </>
  );
}
