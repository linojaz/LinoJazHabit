import Link from "next/link";

export default function Footer() {
  return (
    <footer style={{ background: "var(--carbon)", color: "var(--on-dark)" }}>
      <div className="wrap row" style={{ padding: "56px 24px", justifyContent: "space-between", alignItems: "flex-start", gap: 32 }}>
        <div className="stack" style={{ gap: 8, maxWidth: 360 }}>
          <div className="mark" style={{ fontSize: 14 }}>LINO JAZ</div>
          <p style={{ fontSize: 14 }}>Para la que nunca para: un rato tuyo, con la vela encendida.</p>
        </div>
        <div className="row" style={{ gap: 48, alignItems: "flex-start", fontFamily: "var(--font-title)", fontSize: 14 }}>
          <div className="stack" style={{ gap: 10 }}>
            <span className="eyebrow" style={{ color: "var(--tint)" }}>Ayuda</span>
            <Link href="/ayuda/envios" style={{ color: "var(--on-dark)", textDecoration: "none" }}>Envíos y retiros</Link>
            <Link href="/ayuda/como-recargar" style={{ color: "var(--on-dark)", textDecoration: "none" }}>Cómo recargar tu vela o difusor</Link>
            <Link href="/ayuda/arrepentimiento" style={{ color: "var(--on-dark)", textDecoration: "none" }}>Botón de arrepentimiento</Link>
          </div>
          <div className="stack" style={{ gap: 10 }}>
            <span className="eyebrow" style={{ color: "var(--tint)" }}>Lino Jaz</span>
            <a href="#" /* TODO: cuenta de Instagram */ style={{ color: "var(--on-dark)", textDecoration: "none" }}>Instagram</a>
            <Link href="/habit" style={{ color: "var(--on-dark)", textDecoration: "none" }}>HABIT.</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
