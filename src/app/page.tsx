import Link from "next/link";
import ProductArt from "@/components/ProductArt";
import { asset } from "@/lib/photos";
import ProductCard from "@/components/store/ProductCard";
import { AROMA_LIBRARY, formatPrice, getStoreProduct, inCategory, PROMOS } from "@/lib/store";

const TILES = [
  { slug: "aromas", name: "Aromas", line: "Velas de soja, difusores y home sprays", kind: "vela", tone: "#e9e2d3", img: "/fotos/367376357-3.webp" },
  { slug: "gift-sets", name: "Gift sets", line: "Listos para regalar", kind: "set", tone: "#e6dccd", img: "/fotos/375341727-4.webp" },
  { slug: "textiles", name: "Textiles", line: "Mantas Piano Piano", kind: "manta", tone: "#cfc6b8", color: "#a08d7a", img: "/fotos/367437785-2.webp" },
  { slug: "cesteria-nordica", name: "Cestería nórdica", line: "Para la mesa y el orden", kind: "cesta", tone: "#d8cdbd", color: "#5a4030", img: "/fotos/383368269-2.webp" },
  { slug: "home", name: "Home", line: "Objetos hechos a mano en Córdoba", kind: "cuadro", tone: "#ece8e0", img: "/fotos/367446688-1.webp" },
];

const PERKS = [
  { t: `${PROMOS.installments} cuotas sin interés`, s: "Con todas las tarjetas de crédito" },
  { t: "10% off con transferencia", s: "Se aplica en el checkout" },
  { t: `Envío gratis desde ${formatPrice(PROMOS.freeShippingFrom)}`, s: "A todo el país" },
  { t: "Packaging de regalo", s: "En cada pedido, con nota si querés" },
];

export default function Home() {
  const top = inCategory("los-mas-elegidos").slice(0, 8);
  const navidad = getStoreProduct("vela-0000-un-deseo-a-medianoche")!;
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="stack" style={{ gap: 20 }}>
            <span className="eyebrow">Lino Jaz · Córdoba</span>
            <h1 className="hero-title">bajá el ritmo</h1>
            <p className="lede">Velas, aromas y mantas para habitar despacio. Rituales cotidianos hechos y elegidos a mano por una madre y sus hijas.</p>
            <div className="row">
              <Link className="btn btn-cta" href="/tienda">Comprar ahora</Link>
              <Link className="btn btn-ghost" href="/habit/test">Encontrá tu aroma</Link>
            </div>
          </div>
          <div className="hero-art"><img className="photo" src={asset("/fotos/367367968-2.webp")} alt="Vela aromática Armonía encendida" /></div>
        </div>
      </section>

      <section className="perks">
        <div className="wrap perks-grid">
          {PERKS.map((p) => <div key={p.t} className="stack" style={{ gap: 2 }}><strong className="title" style={{ fontSize: 15 }}>{p.t}</strong><span className="small">{p.s}</span></div>)}
        </div>
      </section>

      <section className="wrap section-sm stack" style={{ gap: 24 }}>
        <div className="row between"><h2>elegí por categoría</h2><Link href="/tienda">Ver toda la tienda →</Link></div>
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

      <section className="wrap section-sm stack" style={{ gap: 24 }}>
        <div className="row between"><h2>los más elegidos</h2><Link href="/categoria/los-mas-elegidos">Ver todos →</Link></div>
        <div className="pgrid">{top.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>

      <section className="navidad">
        <div className="wrap hero-grid" style={{ paddingTop: 56, paddingBottom: 56 }}>
          <div className="hero-art"><img className="photo" src={asset("/fotos/386831266-1.webp")} alt={navidad.name} loading="lazy" /></div>
          <div className="stack" style={{ gap: 16 }}>
            <span className="eyebrow" style={{ color: "var(--tint)" }}>Edición limitada · Navidad 2026</span>
            <h2 style={{ fontSize: "clamp(32px, 4vw, 48px)" }}>vela 00:00, un deseo a medianoche</h2>
            <p>Encendé tu vela durante la cena de Nochebuena. Cuando el reloj marque las doce, cerrá los ojos y pedí un deseo. Soplá suavemente y guardalo para vos.</p>
            <div className="row"><Link className="btn btn-light" href={`/productos/${navidad.slug}`}>Quiero la mía · {formatPrice(navidad.price)}</Link></div>
          </div>
        </div>
      </section>

      <section className="wrap section-sm stack" style={{ gap: 24 }}>
        <div className="row between"><h2>guía de aromas</h2><Link href="/pagina/guia-de-aromas">Ver la guía →</Link></div>
        <div className="aroma-strip">
          {AROMA_LIBRARY.map((a) => (
            <Link key={a.slug} href={`/categoria/${a.slug}`} className="aroma-chip">
              <strong className="title">{a.name}</strong>
              <span className="small">{a.mood || a.family}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="dark">
        <div className="wrap hero-grid" style={{ paddingTop: 64, paddingBottom: 64 }}>
          <div className="stack" style={{ gap: 14 }}>
            <div className="title" style={{ fontSize: 72, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 0.9 }}>habit.</div>
            <span className="mark" style={{ fontSize: 12 }}>by Lino Jaz</span>
            <h2>los aromas también se habitan</h2>
            <p className="lede">Hacé el test, recibí tres muestras en casa, elegí tu envase y después renová solo el aroma, a menor costo.</p>
            <div className="row"><Link className="btn btn-cta" href="/habit/test">Hacé el test de aromas</Link><Link className="btn btn-light" href="/habit">Conocé HABIT.</Link></div>
          </div>
          <div className="hero-art"><ProductArt kind="difusor" tone="#4a5440" view={2} label="Difusor HABIT" /></div>
        </div>
      </section>

      <section className="wrap section-sm">
        <div className="sheet pad row between" style={{ gap: 20 }}>
          <div className="stack" style={{ gap: 6, flex: "1 1 420px" }}>
            <span className="eyebrow">Empresas</span>
            <h2 style={{ fontSize: 28 }}>regalos corporativos con tu logo</h2>
            <p>Descuentos desde 10 unidades: 5%, 10%, 15% y hasta 20% desde 50 unidades.</p>
          </div>
          <Link className="btn" href="/pagina/mayoristas">Ver mayoristas y empresas</Link>
        </div>
      </section>
    </>
  );
}
