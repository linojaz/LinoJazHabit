import type { Metadata } from "next";
import { CONTACT, igLink, waLink } from "@/lib/contact";
import Link from "next/link";
import { notFound } from "next/navigation";
import ContactForm from "@/components/store/ContactForm";
import { AROMA_LIBRARY, formatPrice, PROMOS, SHIPPING_METHODS } from "@/lib/store";

type Page = { title: string; lede?: string; body: React.ReactNode };

const CARE = {
  vela: "En el primer encendido dejala prendida hasta que se derrita toda la superficie, así no hace túnel. Cortá la mecha a 5 mm antes de cada uso y no la dejes encendida más de 4 horas seguidas ni sin supervisión.",
  difusor: "Dalo vuelta a las varillas cada 3 o 4 días para renovar el aroma. Ubicalo lejos del sol directo y de fuentes de calor.",
  cesteria: "Limpiar suavemente con un paño apenas húmedo y dejar secar al aire. Evitar la inmersión en agua, los productos abrasivos, la humedad prolongada y el contacto directo con fuentes de calor.",
  manta: "Lavar con agua fría, sin lavandina, centrifugado suave, secar a la sombra, no retorcer y planchar suave si hace falta.",
};

const PAGES: Record<string, Page> = {
  nosotras: {
    title: "nosotras",
    lede: "Velas, aromas y mantas para habitar despacio.",
    body: (
      <>
        <p>Lino Jaz son rituales cotidianos hechos y elegidos a mano por una madre y sus hijas, en Córdoba.</p>
        <p>Hacemos velas de cera de soja, difusores y home sprays, y elegimos mantas, cestería nórdica y objetos para que la casa se viva sin apuro.</p>
        <p className="small">Texto base tomado de la descripción de la tienda: completar con la historia de Lino Jaz.</p>
      </>
    ),
  },
  "guia-de-aromas": {
    title: "guía de aromas",
    lede: "Seis fragancias, una para cada momento de la casa.",
    body: (
      <div className="aroma-grid">
        {AROMA_LIBRARY.map((a) => (
          <Link key={a.slug} href={`/categoria/${a.slug}`} className="sheet pad stack" style={{ gap: 6, textDecoration: "none", color: "var(--carbon)" }}>
            <span className="eyebrow">{a.family}</span>
            <strong className="title" style={{ fontSize: 22 }}>{a.name}</strong>
            {a.mood && <span style={{ fontStyle: "italic" }}>{a.mood}</span>}
            {a.candle && <span className="small">Vela {a.candle}</span>}
            <span className="small" style={{ color: "var(--oliva)" }}>Ver productos →</span>
          </Link>
        ))}
        <div className="sheet pad stack" style={{ gap: 8, background: "var(--oliva)", color: "var(--hueso)" }}>
          <strong className="title" style={{ fontSize: 22 }}>¿no sabés cuál elegir?</strong>
          <span>Hacé el test de HABIT. y te sugerimos tres aromas para probar en casa.</span>
          <Link href="/habit/test" style={{ color: "var(--hueso)", fontWeight: 700 }}>Hacer el test →</Link>
        </div>
      </div>
    ),
  },
  "como-comprar": {
    title: "cómo comprar",
    body: (
      <ol className="steps">
        <li><strong>Elegí tus productos.</strong> En cada producto elegí la fragancia, el color o la funda, y agregalo al carrito.</li>
        <li><strong>Revisá tu carrito.</strong> Podés sumar un cupón y una nota de regalo, y calcular el envío con tu código postal.</li>
        <li><strong>Completá tus datos y la entrega.</strong> Enviamos a todo el país por Correo Argentino y Andreani; en Córdoba capital coordinamos la entrega por WhatsApp.</li>
        <li><strong>Pagá.</strong> Con Mercado Pago (tarjeta en {PROMOS.installments} cuotas sin interés, débito, dinero en cuenta o efectivo) o por transferencia con 10% de descuento.</li>
        <li><strong>Seguí tu pedido.</strong> Te avisamos por mail y WhatsApp cuando lo preparamos y cuando sale, con el número de seguimiento.</li>
      </ol>
    ),
  },
  envios: {
    title: "envíos",
    lede: `Envío gratis superando los ${formatPrice(PROMOS.freeShippingFrom)}.`,
    body: (
      <>
        <ul className="ship-list">
          {SHIPPING_METHODS.map((m) => <li key={m.id}><span><strong>{m.group}</strong> · {m.label}</span><span className="small">{m.eta}</span></li>)}
        </ul>
        <p>Los productos hechos a pedido suman su tiempo de elaboración, que figura en cada producto.</p>
        <p className="small">Los costos se calculan con tu código postal cuando conectemos el cotizador de cada correo.</p>
      </>
    ),
  },
  "cambios-y-devoluciones": {
    title: "cambios y devoluciones",
    body: (
      <>
        <p>Tenés 10 días corridos desde que recibís tu compra para arrepentirte, sin dar explicaciones (Ley 24.240 de Defensa del Consumidor). Podés hacerlo desde el <Link href="/pagina/arrepentimiento">botón de arrepentimiento</Link>.</p>
        <p>El producto tiene que estar sin uso, en su packaging original. Las velas encendidas, los productos personalizados y los pedidos corporativos con diseño aprobado no tienen cambio, salvo falla.</p>
        <p>Si algo llegó dañado, escribinos dentro de las 48 h con una foto y lo resolvemos.</p>
        <p className="small">Texto base: revisar contra la política publicada hoy en la tienda.</p>
      </>
    ),
  },
  "cuidado-de-productos": {
    title: "cuidado de productos",
    body: (
      <div className="stack" style={{ gap: 18 }}>
        <div><h3>velas</h3><p>{CARE.vela}</p></div>
        <div><h3>difusores</h3><p>{CARE.difusor}</p></div>
        <div><h3>cestería nórdica</h3><p>{CARE.cesteria}</p></div>
        <div><h3>mantas</h3><p>{CARE.manta}</p></div>
        <p className="small">Velas y difusores: texto base, reemplazar por la guía de Lino Jaz.</p>
      </div>
    ),
  },
  mayoristas: {
    title: "mayoristas y empresas",
    lede: "Regalos para equipos, clientes, eventos y fechas especiales.",
    body: (
      <>
        <table className="mini">
          <tbody>{[...PROMOS.wholesale].reverse().map((w) => <tr key={w.from}><td>Desde {w.from} unidades</td><td><strong>{Math.round(w.off * 100)}% OFF</strong></td></tr>)}</tbody>
        </table>
        <p>Sumá al carrito los productos de aromas y gift sets: el descuento se aplica solo al llegar a la cantidad. Podés combinar productos y fragancias. No incluye textiles y no se acumula con otras promociones.</p>
        <p>Para personalizarlos con tu logo, sumá la <Link href="/productos/personalizacion-corporativa-por-unidad">personalización corporativa</Link> en la misma cantidad que tus regalos.</p>
        <div className="row"><Link className="btn" href="/categoria/regalos-corporativos">Ver regalos corporativos</Link><Link className="btn btn-ghost" href="/pagina/contacto">Pedir una propuesta</Link></div>
      </>
    ),
  },
  contacto: {
    title: "contacto",
    lede: "Escribinos y te respondemos a la brevedad.",
    body: (
      <>
        <ul>
          <li>WhatsApp y teléfono: <a href={waLink()} target="_blank" rel="noreferrer">{CONTACT.phone}</a></li>
          <li>Email: <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
          <li>Instagram: <a href={igLink} target="_blank" rel="noreferrer">@{CONTACT.instagram}</a></li>
          <li>{CONTACT.city}</li>
        </ul>
        <ContactForm kind="contacto" />
      </>
    ),
  },
  arrepentimiento: {
    title: "botón de arrepentimiento",
    lede: "Si te arrepentiste de tu compra, completá este formulario dentro de los 10 días de recibirla.",
    body: <ContactForm kind="arrepentimiento" />,
  },
};

export function generateStaticParams() {
  return Object.keys(PAGES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = PAGES[(await params).slug];
  return p ? { title: p.title.charAt(0).toUpperCase() + p.title.slice(1) } : {};
}

export default async function Pagina({ params }: { params: Promise<{ slug: string }> }) {
  const p = PAGES[(await params).slug];
  if (!p) notFound();
  return (
    <section className="wrap section stack prose" style={{ gap: 18 }}>
      <h1>{p.title}</h1>
      {p.lede && <p className="lede">{p.lede}</p>}
      {p.body}
    </section>
  );
}
