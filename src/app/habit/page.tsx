import Link from "next/link";
import type { Metadata } from "next";
import { AROMAS, formatARS, getProduct } from "@/lib/catalog";

export const metadata: Metadata = { title: "HABIT. Aromas", description: "Los aromas también se habitan. Test de aromas, envases de vela y difusor, y refills." };

const STEPS = [
  { n: "01", t: "descubrí", d: "Hacé el test, recibí en casa tus tres aromas sugeridos y descubrí cuál es el tuyo." },
  { n: "02", t: "elegí tu envase", d: "Vela o difusor: elegí tu envase con el aroma que te gustó. Es tuyo y se queda en casa." },
  { n: "03", t: "renová", d: "Cuando se termine, pedí el refill de tu vela o tu difusor, a un costo más bajo que uno nuevo." },
];

export default function Habit() {
  const air = getProduct("AIR-125")!;
  const fire = getProduct("FIRE-210")!;
  const muestrario = getProduct("MUESTRARIO-3")!;
  return (
    <>
      <section className="wrap section row" style={{ gap: 48, alignItems: "center" }}>
        <div className="stack" style={{ flex: "1 1 440px", gap: 22 }}>
          <div className="title" style={{ fontSize: 88, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 0.9, color: "var(--oliva)" }}>
            habit.
            <div className="mark" style={{ fontSize: 13, color: "var(--carbon)", marginTop: 10, letterSpacing: "0.32em" }}>by Lino Jaz</div>
          </div>
          <h1>los aromas también se habitan</h1>
          <p className="lede">Descubrí el aroma de tu casa, elegilo y renovalo cuando quieras. El envase se queda con vos. El aroma evoluciona.</p>
          <div className="row">
            <Link className="btn" href="/habit/test">Hacé el test de aromas</Link>
            <Link className="btn btn-ghost" href="/habit/refill">Ya tengo mi envase: quiero un refill</Link>
          </div>
        </div>
        <div className="slot" style={{ flex: "1 1 480px", aspectRatio: "5 / 4" }}>Foto: difusor en vidrio ámbar, luz natural</div>
      </section>

      <section className="band">
        <div className="wrap section stack" style={{ gap: 32 }}>
          <div className="stack" style={{ gap: 8 }}><span className="eyebrow">Cómo funciona</span><h2>descubrí. elegí. renová</h2></div>
          <div className="grid">
            {STEPS.map((s) => (
              <div key={s.n} className="sheet sheet-top pad stack" style={{ gap: 10 }}>
                <div className="num" style={{ fontSize: 44 }}>{s.n}</div>
                <h3 style={{ fontSize: 22 }}>{s.t}</h3>
                <p style={{ fontSize: 15 }}>{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="coleccion" className="wrap section stack" style={{ gap: 32 }}>
        <div className="stack" style={{ gap: 8 }}>
          <span className="eyebrow">La colección</span>
          <h2>empezá por donde quieras</h2>
          <p className="small">Precios de referencia, a confirmar.</p>
        </div>
        <div className="grid">
          <Card eyebrow="Muestrario · 3 aromas" title="tres aromas elegidos para vos" text="Completás el test y te llegan las tres muestras de 2 ml que mejor van con tu casa." price={formatARS(muestrario.price)} href="/habit/test" cta="Hacer el test" />
          <Card eyebrow={`Difusor AIR · ${air.size}`} title="tu aroma, siempre en el aire" text="Tu envase de difusor, con varillas y el aroma que elegiste. Después, solo lo recargás." price={formatARS(air.price)} href="/habit/envase?tipo=air" cta="Elegir" />
          <Card eyebrow={`Vela FIRE · ${fire.size}`} title="tu aroma, encendido" text="Tu envase de vela en vidrio ámbar. Cuando se consume, lo recargás con tu aroma." price={formatARS(fire.price)} href="/habit/envase?tipo=fire" cta="Elegir" />
          <Card eyebrow="Refills · vela y difusor" title="renová sin comprar otro envase" text="Refill de difusor desde $16.900 y de vela desde $26.900. Más bajo que un producto nuevo." price="desde $16.900" href="/habit/refill" cta="Pedir refill" accent />
        </div>
      </section>

      <section id="biblioteca" className="dark">
        <div className="wrap section stack" style={{ gap: 32 }}>
          <div className="stack" style={{ gap: 8 }}>
            <span className="eyebrow">Biblioteca olfativa</span>
            <h2>la biblioteca de aromas</h2>
            <p style={{ maxWidth: 620 }}>Cada aroma tiene su número. El test elige tres de acá para vos, y el que te guste lo encontrás siempre igual para tu próximo refill.</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 1, background: "rgba(240,237,226,0.25)", border: "1px solid rgba(240,237,226,0.25)" }}>
            {AROMAS.map((a) => (
              <div key={a.id} className="stack" style={{ background: "var(--oliva)", padding: 24, gap: 8, minHeight: 170 }}>
                <div className="num" style={{ fontSize: 40, color: "var(--tint)" }}>{a.id}</div>
                <div className="title" style={{ fontSize: 16, letterSpacing: "0.12em" }}>{a.name}</div>
                <div style={{ fontSize: 14 }}>{a.notes}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap section row" style={{ gap: 48, alignItems: "center" }}>
        <div className="stack" style={{ flex: "1 1 420px" }}>
          <span className="eyebrow">Próximamente · tarjeta HABIT</span>
          <h2>completá tu tarjeta y llevate una recarga sin costo</h2>
          <p>Muy pronto, cada refill que pidas va a sumar en tu tarjeta HABIT. Cuando la completes, tu próxima recarga va por nuestra cuenta.</p>
          <p className="small">Condiciones a definir.</p>
        </div>
        <div className="dark pad stack" style={{ flex: "1 1 360px", padding: 32 }}>
          <div className="title" style={{ fontSize: 34, fontWeight: 800, letterSpacing: "-0.05em" }}>habit.</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 12 }}>
            {[0, 1, 2, 3].map((i) => <div key={i} style={{ aspectRatio: "1 / 1", borderRadius: "50%", border: "1.5px dashed var(--tint)" }} />)}
            <div className="title" style={{ aspectRatio: "1 / 1", borderRadius: "50%", background: "var(--hueso)", color: "var(--oliva)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 800 }}>GRATIS</div>
          </div>
        </div>
      </section>
    </>
  );
}

function Card(p: { eyebrow: string; title: string; text: string; price: string; href: string; cta: string; accent?: boolean }) {
  return (
    <div className="sheet stack" style={{ gap: 0 }}>
      <div className="slot" style={{ aspectRatio: "1 / 1", background: "var(--lino)" }}>{p.eyebrow}</div>
      <div className="pad stack" style={{ gap: 8, flexGrow: 1 }}>
        <span className="eyebrow" style={{ color: "var(--oliva)" }}>{p.eyebrow}</span>
        <h3>{p.title}</h3>
        <p style={{ fontSize: 14, flexGrow: 1 }}>{p.text}</p>
        <div className="row" style={{ justifyContent: "space-between", marginTop: 8 }}>
          <span className="price" style={{ fontSize: p.price.startsWith("$") ? 20 : 15 }}>{p.price}</span>
          <Link className={p.accent ? "btn btn-cta" : "btn"} href={p.href} style={{ minHeight: 44, padding: "10px 18px", fontSize: 14 }}>{p.cta}</Link>
        </div>
      </div>
    </div>
  );
}
