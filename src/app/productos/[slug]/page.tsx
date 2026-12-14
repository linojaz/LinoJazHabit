import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductBuy from "@/components/store/ProductBuy";
import ProductCard from "@/components/store/ProductCard";
import Reviews from "@/components/store/Reviews";
import { breadcrumb, getStoreProduct, PRODUCTS } from "@/lib/store";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getStoreProduct((await params).slug);
  return p ? { title: p.name, description: p.desc[0] } : {};
}

const MAIN_CATS = ["velas-aromaticas", "difusores", "home-sprays", "gift-sets", "textiles", "individuales", "posavasos", "minibandejas", "bandejas-y-canastos", "bases-decorativas", "home", "pedidos-mayoristas"];

export default async function Producto({ params }: { params: Promise<{ slug: string }> }) {
  const p = getStoreProduct((await params).slug);
  if (!p) notFound();
  const main = MAIN_CATS.find((c) => p.cats.includes(c)) ?? "tienda";
  const crumbs = breadcrumb(main);
  const related = PRODUCTS.filter((x) => x.id !== p.id && x.cats.includes(main)).slice(0, 4);
  const complement = PRODUCTS.filter((x) => x.id !== p.id && !x.cats.includes(main) && x.price > 0 &&
    (p.kind === "vela" || p.kind === "difusor" || p.kind === "spray" ? x.cats.includes("bases-decorativas") || x.kind === "manta" : x.cats.includes("aromas"))).slice(0, 4);

  return (
    <>
      <nav aria-label="Migas de pan" className="wrap crumbs">
        <Link href="/">Inicio</Link>
        {crumbs.map((c) => <span key={c.slug}> / <Link href={c.slug === "tienda" ? "/tienda" : `/categoria/${c.slug}`}>{c.name}</Link></span>)}
      </nav>

      <section className="wrap" style={{ paddingBottom: 56 }}>
        <ProductBuy p={p} />
      </section>

      <section className="band">
        <div className="wrap section-sm pdp-text">
          <div className="stack" style={{ gap: 14 }}>
            <h2>descripción</h2>
            {p.desc.map((d, i) => <p key={i}>{d}</p>)}
          </div>
          <div className="stack" style={{ gap: 0 }}>
            {p.details && (
              <details className="acc" open>
                <summary>Detalles</summary>
                <ul>{p.details.map((d) => <li key={d}>{d}</li>)}</ul>
              </details>
            )}
            {p.care && (
              <details className="acc">
                <summary>Cuidados</summary>
                <p>{p.care}</p>
              </details>
            )}
            {(p.kind === "vela" || p.kind === "set") && (
              <details className="acc">
                <summary>Cuidado de tu vela</summary>
                <p>En el primer encendido dejala prendida hasta que toda la superficie se derrita, así no hace túnel. Cortá la mecha a 5 mm antes de cada uso y no la dejes encendida más de 4 horas seguidas ni sin supervisión.</p>
                <p className="small">Texto provisorio: reemplazar por la guía de cuidado de Lino Jaz.</p>
              </details>
            )}
            <details className="acc">
              <summary>Envíos, cambios y devoluciones</summary>
              <p>Enviamos a todo el país por Correo Argentino y Andreani, y en Córdoba capital coordinamos la entrega. Tenés 10 días para arrepentirte de tu compra.</p>
              <p><Link href="/pagina/cambios-y-devoluciones">Ver política de cambios y devoluciones</Link></p>
            </details>
            <details className="acc">
              <summary>¿Es para regalar?</summary>
              <p>Todos los productos llegan con packaging de Lino Jaz. En el checkout podés sumar una nota de regalo.</p>
            </details>
          </div>
        </div>
      </section>

      <section className="wrap section-sm">
        <Reviews productId={p.id} />
      </section>

      {complement.length > 0 && (
        <section className="wrap section-sm stack" style={{ gap: 20 }}>
          <h2>combinalo con</h2>
          <div className="pgrid">{complement.map((x) => <ProductCard key={x.id} p={x} />)}</div>
        </section>
      )}
      {related.length > 0 && (
        <section className="wrap section-sm stack" style={{ gap: 20, paddingBottom: 72 }}>
          <h2>también te puede gustar</h2>
          <div className="pgrid">{related.map((x) => <ProductCard key={x.id} p={x} />)}</div>
        </section>
      )}
    </>
  );
}
