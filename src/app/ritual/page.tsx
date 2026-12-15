import type { Metadata } from "next";
import Link from "next/link";
import QRCode from "qrcode";
import RitualCounter from "@/components/store/RitualCounter";
import { asset } from "@/lib/photos";
import { waLink } from "@/lib/contact";

export const metadata: Metadata = { title: "Tu ritual", description: "Lo que abre el QR de la caja Lino Jaz: primer encendido, cuidados y contador de horas." };

const SITE = process.env.SITE_URL ?? "https://www.linojaz.com";

export default async function Ritual() {
  // El QR impreso en la tarjeta de la caja apunta a esta página.
  const qr = await QRCode.toString(`${SITE}/ritual`, { type: "svg", margin: 0, color: { dark: "#2d2620", light: "#00000000" } });
  return (
    <>
      <section className="ritual-hero">
        <div className="wrap hero-grid" style={{ paddingTop: 56, paddingBottom: 56 }}>
          <div className="stack" style={{ gap: 16 }}>
            <span className="eyebrow">Escaneaste tu caja Lino Jaz</span>
            <h1 className="hero-title" style={{ fontSize: "clamp(44px, 6vw, 76px)" }}>empieza tu ritual</h1>
            <p className="lede">Gracias por elegirnos. Acá tenés lo necesario para que tu aroma rinda al máximo, y un contador para avisarte antes de que se termine.</p>
            <div className="row"><a className="btn btn-cta" href="#contador">Activar el contador</a><a className="btn btn-ghost" href="#encendido">Primer encendido</a></div>
          </div>
          <div className="hero-art"><img className="photo" src={asset("/fotos/367367968-2.webp")} alt="Vela encendida" /></div>
        </div>
      </section>

      <section id="encendido" className="wrap section-sm stack" style={{ gap: 24 }}>
        <h2>en 3 pasos</h2>
        <ol className="ritual-steps">
          <li><strong>Primer encendido largo.</strong> Dejala prendida 2 a 3 horas, hasta que se derrita toda la superficie. Así no hace túnel.</li>
          <li><strong>Mecha a 5 mm.</strong> Cortala antes de cada encendido para una llama pareja y sin humo.</li>
          <li><strong>Sesiones de 2 a 3 horas.</strong> Tu vela Lino Jaz rinde entre 40 y 50 horas. Nunca la dejes encendida sin supervisión.</li>
        </ol>
        <p className="small">¿Tenés un difusor? Dá vuelta las varillas cada 3 o 4 días para renovar el aroma.</p>
      </section>

      <section id="contador" className="band">
        <div className="wrap section-sm">
          <RitualCounter />
        </div>
      </section>

      <section className="wrap section-sm infoblocks">
        <div className="sheet pad stack" style={{ gap: 8 }}>
          <span className="eyebrow">Para el momento</span>
          <h3>una playlist para bajar el ritmo</h3>
          <p>Música tranquila para encender la vela y quedarte un rato. <em>Link a completar por Lino Jaz.</em></p>
        </div>
        <div className="sheet pad stack" style={{ gap: 8 }}>
          <span className="eyebrow">Avisos por WhatsApp</span>
          <h3>te escribimos antes de que se termine</h3>
          <p>Recibí el aviso de recompra y la recarga a menor costo.</p>
          <a href={waLink("Hola Lino Jaz! Quiero activar los avisos de mi vela")} target="_blank" rel="noreferrer">Activar por WhatsApp →</a>
        </div>
        <div className="sheet pad stack" style={{ gap: 8 }}>
          <span className="eyebrow">Recargá</span>
          <h3>el envase se queda, el aroma se renueva</h3>
          <p>Con HABIT recargás tu vela o difusor sin comprar un envase nuevo.</p>
          <Link href="/habit/refill">Ver recargas →</Link>
        </div>
      </section>

      <section className="wrap section-sm" style={{ paddingBottom: 72 }}>
        <div className="qrcard">
          <div className="qrcard-qr" dangerouslySetInnerHTML={{ __html: qr }} />
          <div className="stack" style={{ gap: 6 }}>
            <span className="eyebrow">Así va en la tarjeta de la caja</span>
            <strong className="title" style={{ fontSize: 22 }}>Escaneá y empezá tu ritual</strong>
            <span className="small">Lino Jaz · bajá el ritmo</span>
          </div>
        </div>
      </section>
    </>
  );
}
