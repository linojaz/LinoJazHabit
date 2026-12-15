import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductBuy from "@/components/store/ProductBuy";
import ProductCard from "@/components/store/ProductCard";
import Reviews from "@/components/store/Reviews";
import RitualBundle from "@/components/store/RitualBundle";
import { CrossSell, RecentlyViewed } from "@/components/store/ProductExtras";
import { waLink } from "@/lib/contact";
import { productPhotos } from "@/lib/photos";
import { breadcrumb, formatPrice, getStoreProduct, hasStock, minPrice, PRODUCTS, PROMOS } from "@/lib/store";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getStoreProduct((await params).slug);
  return p ? { title: p.name, description: p.desc[0] } : {};
}

const MAIN_CATS = ["velas-aromaticas", "difusores", "home-sprays", "textiles", "individuales", "posavasos", "minibandejas", "bandejas-y-canastos", "bases-decorativas", "home", "gift-sets", "pedidos-mayoristas"];

export default async function Producto({ params }: { params: Promise<{ slug: string }> }) {
  const p = getStoreProduct((await params).slug);
  if (!p) notFound();
  const main = MAIN_CATS.find((c) => p.cats.includes(c)) ?? "tienda";
  const crumbs = breadcrumb(main);
  const related = PRODUCTS.filter((x) => x.id !== p.id && x.cats.includes(main)).slice(0, 4);
  // Complementos: un producto por tipo distinto (como "Para comprar con este producto" de Tiendanube).
  const order = p.cats.includes("aromas") || p.kind === "set" ? ["cesta", "manta", "spray", "cuadro", "difusor", "vela"] : ["spray", "vela", "cuadro", "difusor", "manta"];
  const complement = order
    .filter((k) => k !== p.kind)
    .map((k) => PRODUCTS.find((x) => x.kind === k && x.id !== p.id && x.price > 0 && !x.cats.includes(main)))
    .filter((x): x is NonNullable<typeof x> => !!x)
    .slice(0, 3);

  const isAroma = p.cats.includes("aromas") || p.kind === "set";
  return (
    <>
      {/* Datos estructurados: permiten que buscadores y asistentes de IA lean precio, stock y fotos */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "Product", name: p.name, sku: p.id, brand: { "@type": "Brand", name: "Lino Jaz" },
        description: [p.tagline, ...p.desc].filter(Boolean).join(" "), image: productPhotos(p.id),
        category: crumbs.map((c) => c.name).join(" > "),
        ...(minPrice(p) > 0 ? { offers: { "@type": "Offer", priceCurrency: "ARS", price: minPrice(p), availability: hasStock(p) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", url: `/productos/${p.slug}` } } : {}),
      }).replace(/</g, "\\u003c") }} />
      <section className="wrap pdp-wrap">
        <ProductBuy p={p} crumbs={crumbs} />
      </section>

      <RitualBundle p={p} />

      <section className="band">
        <div className="wrap trustbar">
          <div><strong>Envío gratis</strong><span>Superando los {formatPrice(PROMOS.freeShippingFrom)}</span></div>
          <div><strong>Envíos a todo el país</strong><span>Correo Argentino, Andreani y entrega en Córdoba</span></div>
          <div><strong>Listo para regalar</strong><span>Caja Lino Jaz con tarjeta. Pedí tu dedicatoria por WhatsApp</span></div>
          <div><strong>Cambios y devoluciones</strong><span>Hasta 10 días hábiles desde la entrega</span></div>
          <div><strong>Compra 100% segura</strong><span>Mercado Pago, tarjetas o transferencia</span></div>
        </div>
      </section>

      {isAroma && (
        <section className="wrap section-sm infoblocks">
          <div className="sheet pad stack" style={{ gap: 8 }}>
            <span className="eyebrow">Guía de aromas</span>
            <h3>¿cómo huele cada aroma?</h3>
            <p>Verbena, Flores Blancas, Gardenia, Vainilla &amp; Coco, Wanama y Bouquet Cher: conocé sus notas antes de elegir.</p>
            <Link href="/pagina/guia-de-aromas">Ver la guía de aromas →</Link>
          </div>
          {(p.kind === "vela" || p.kind === "set") && (
            <div className="sheet pad stack" style={{ gap: 8 }}>
              <span className="eyebrow">Cuidado de tu vela</span>
              <h3>para que dure 40 a 50 horas</h3>
              <p>Encendela en sesiones de 2 a 3 horas, dejando que se derrita toda la superficie, y cortá la mecha a unos 5 mm antes de cada encendido.</p>
              <Link href="/pagina/cuidado-de-productos">Más cuidados →</Link>
            </div>
          )}
          <div className="sheet pad stack" style={{ gap: 8 }}>
            <span className="eyebrow">Etiquetas personalizadas</span>
            <h3>con tu logo o un nombre</h3>
            <p>Logo o mensaje de tu empresa, el nombre de quien lo recibe o un aroma exclusivo para pedidos grandes. Te mandamos una prueba digital para aprobar.</p>
            <Link href="/pagina/mayoristas">Pedir presupuesto →</Link>
          </div>
        </section>
      )}

      <section className="wrap section-sm">
        <div className="sheet pad row between" style={{ gap: 20 }}>
          <div className="stack" style={{ gap: 4, flex: "1 1 360px" }}>
            <h3>¿dudas antes de comprar?</h3>
            <p>Escribinos por WhatsApp y te ayudamos a elegir.</p>
          </div>
          <a className="btn" href={waLink(`Hola! Tengo una consulta sobre ${p.name}`)} target="_blank" rel="noreferrer">Escribinos por WhatsApp</a>
        </div>
      </section>

      {p.wholesale && (
        <section className="wrap section-sm" style={{ paddingTop: 0 }}>
          <div className="sheet pad sheet-top stack" style={{ gap: 8 }}>
            <span className="eyebrow">Regalos corporativos y mayoristas</span>
            <p><strong>5% OFF desde 10 unidades, 10% desde 20, 15% desde 30 y 20% desde 50.</strong> Se aplica solo en el carrito.</p>
            <Link href="/categoria/regalos-corporativos">Ver regalos corporativos →</Link>
          </div>
        </section>
      )}

      <section className="wrap section-sm">
        <Reviews productId={p.id} />
      </section>

      <CrossSell list={complement} />

      {related.length > 0 && (
        <section className="wrap section-sm stack" style={{ gap: 20 }}>
          <h2>productos similares</h2>
          <div className="pgrid">{related.map((x) => <ProductCard key={x.id} p={x} />)}</div>
        </section>
      )}

      <RecentlyViewed current={p.id} />
    </>
  );
}
