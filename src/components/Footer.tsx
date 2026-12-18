import Link from "next/link";
import { CONTACT, igLink, waLink } from "@/lib/contact";
import Extras from "@/components/store/Extras";

const COLS = [
  { title: "Tienda", links: [["/tienda", "Toda la tienda"], ["/categoria/aromas", "Aromas"], ["/categoria/gift-sets", "Gift sets"], ["/categoria/textiles", "Textiles"], ["/categoria/cesteria-nordica", "Cestería nórdica"], ["/categoria/home", "Home"], ["/habit", "HABIT."]] },
  { title: "Info", links: [["/pagina/nosotras", "Nosotras"], ["/pagina/guia-de-aromas", "Guía de aromas"], ["/pagina/como-comprar", "Cómo comprar"], ["/pagina/envios", "Envíos"], ["/pagina/cambios-y-devoluciones", "Cambios y devoluciones"], ["/pagina/mayoristas", "Mayoristas"], ["/pagina/contacto", "Contacto"], ["/ritual", "Tu ritual (QR de la caja)"]] },
];
const PAYS = ["Visa", "Mastercard", "Amex", "Naranja", "Cabal", "Maestro", "Mercado Pago", "Transferencia", "Pago Fácil", "Rapipago"];
const SHIPS = ["Correo Argentino", "Andreani", "Envío en Córdoba"];

export default function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap ftr-grid">
        <div className="stack" style={{ gap: 10, maxWidth: 340 }}>
          <div className="mark" style={{ fontSize: 15 }}>LINO JAZ</div>
          <p style={{ fontSize: 14 }}>Velas, aromas y mantas para habitar despacio. Rituales cotidianos hechos y elegidos a mano por una madre y sus hijas.</p>
          <p className="small" style={{ color: "var(--tint)" }}>Córdoba, Argentina</p>
        </div>
        {COLS.map((c) => (
          <div key={c.title} className="stack" style={{ gap: 9 }}>
            <span className="eyebrow">{c.title}</span>
            {c.links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
          </div>
        ))}
        <div className="stack" style={{ gap: 9 }}>
          <span className="eyebrow">Seguinos</span>
          <a href={igLink} target="_blank" rel="noreferrer">Instagram</a>
          <a href={waLink()} target="_blank" rel="noreferrer">WhatsApp {CONTACT.phone}</a>
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          <Link href="/cuenta">Mi cuenta</Link>
        </div>
      </div>
      <div className="wrap ftr-pay">
        <div className="stack" style={{ gap: 8 }}>
          <span className="eyebrow">Medios de pago</span>
          <div className="row" style={{ gap: 6 }}>{PAYS.map((p) => <span key={p} className="paytag">{p}</span>)}</div>
        </div>
        <div className="stack" style={{ gap: 8 }}>
          <span className="eyebrow">Formas de envío</span>
          <div className="row" style={{ gap: 6 }}>{SHIPS.map((p) => <span key={p} className="paytag">{p}</span>)}</div>
        </div>
      </div>
      <div className="wrap ftr-legal">
        <span>© {2026} Lino Jaz. Todos los derechos reservados.</span>
        <div className="row" style={{ gap: 18 }}>
          <Link href="/admin">Administrar tienda</Link>
          <Link href="/pagina/arrepentimiento">Botón de arrepentimiento</Link>
          <a href="https://www.argentina.gob.ar/produccion/defensadelconsumidor/formulario" target="_blank" rel="noreferrer">Defensa de las y los consumidores. Para reclamos ingresá acá</a>
        </div>
      </div>
      <Extras />
    </footer>
  );
}
