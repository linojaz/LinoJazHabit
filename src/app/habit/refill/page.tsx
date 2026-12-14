import type { Metadata } from "next";
import { Suspense } from "react";
import ConfiguratorFromParams from "@/components/ConfiguratorFromParams";

export const metadata: Metadata = { title: "Refills · HABIT." };

export default function Page() {
  return (
    <section className="wrap section row" style={{ gap: 56, alignItems: "flex-start" }}>
      <div className="slot" style={{ flex: "1 1 440px", aspectRatio: "4 / 5" }}>Foto: refill junto a tu vela o difusor</div>
      <div className="stack" style={{ flex: "1 1 440px", gap: 20 }}>
        <span className="eyebrow" style={{ color: "var(--oliva)" }}>HABIT. · Refill</span>
        <h1>renová tu aroma</h1>
        <p>Para tu envase HABIT. Cuesta menos que uno nuevo y tu envase se queda en casa.</p>
        <Suspense fallback={null}>
          <ConfiguratorFromParams mode="refill" />
        </Suspense>
        <div className="stack" style={{ borderTop: "2px solid var(--carbon)", paddingTop: 16, gap: 4 }}>
          <p style={{ fontSize: 14 }}><strong className="title">Próximamente, tarjeta HABIT:</strong> cada refill va a sumar y, cuando la completes, te llevás una recarga sin costo.</p>
        </div>
      </div>
    </section>
  );
}
