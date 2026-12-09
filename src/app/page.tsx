import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";

export default function Home() {
  return (
    <>
      <section className="wrap section row" style={{ gap: 48, alignItems: "center" }}>
        <div className="stack" style={{ flex: "1 1 420px", gap: 20 }}>
          <span className="eyebrow">Lino Jaz</span>
          <h1>objetos y rituales para una casa más lenta</h1>
          <p className="lede">Un rato propio. Una vela encendida, una manta en el sillón, una mesa puesta con calma.</p>
          <div className="row">
            <Link className="btn" href="/habit">Conocé HABIT.</Link>
            <Link className="btn btn-ghost" href="/categoria/cesteria">Ver cestería</Link>
          </div>
        </div>
        <div className="slot" style={{ flex: "1 1 480px", aspectRatio: "5 / 4" }}>Foto: escena en casa, luz natural</div>
      </section>

      <section className="dark">
        <div className="wrap section row" style={{ gap: 48, alignItems: "center" }}>
          <div className="stack" style={{ flex: "1 1 420px" }}>
            <div className="title" style={{ fontSize: 72, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 0.9 }}>habit.</div>
            <span className="mark" style={{ fontSize: 12 }}>by Lino Jaz</span>
            <h2>los aromas también se habitan</h2>
            <p className="lede">Hacé el test, recibí tres muestras en casa, elegí tu envase y renová solo el aroma.</p>
            <div className="row"><Link className="btn btn-cta" href="/habit/test">Hacé el test de aromas</Link></div>
          </div>
          <div className="slot" style={{ flex: "1 1 420px", aspectRatio: "4 / 3", background: "rgba(240,237,226,0.15)", color: "var(--hueso)" }}>Foto: difusor y vela HABIT</div>
        </div>
      </section>

      <section className="wrap section stack" style={{ gap: 32 }}>
        <div className="stack" style={{ gap: 8 }}>
          <span className="eyebrow">La casa completa</span>
          <h2>para cada rincón</h2>
        </div>
        <div className="grid">
          {CATEGORIES.map((c) => (
            <Link key={c.slug} href={`/categoria/${c.slug}`} className="sheet" style={{ textDecoration: "none", color: "var(--carbon)" }}>
              <div className="slot" style={{ aspectRatio: "1 / 1" }}>{c.name}</div>
              <div className="pad stack" style={{ gap: 6 }}>
                <h3>{c.name.toLowerCase()}</h3>
                <p style={{ fontSize: 14 }}>{c.line}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
