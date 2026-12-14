import type { Metadata } from "next";
import { Suspense } from "react";
import ConfiguratorFromParams from "@/components/ConfiguratorFromParams";

export const metadata: Metadata = { title: "Elegí tu envase · HABIT." };

export default function Page() {
  return (
    <section className="wrap section row" style={{ gap: 56, alignItems: "flex-start" }}>
      <div className="slot" style={{ flex: "1 1 440px", aspectRatio: "4 / 5" }}>Foto: envase de vela o difusor en uso</div>
      <div className="stack" style={{ flex: "1 1 440px", gap: 20 }}>
        <span className="eyebrow" style={{ color: "var(--oliva)" }}>HABIT. · Envase</span>
        <h1>elegí tu envase</h1>
        <p>Vela o difusor, con el aroma que descubriste. El envase es tuyo y se queda en casa.</p>
        <Suspense fallback={null}>
          <ConfiguratorFromParams mode="envase" />
        </Suspense>
      </div>
    </section>
  );
}
