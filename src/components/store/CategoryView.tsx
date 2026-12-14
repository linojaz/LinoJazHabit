import Link from "next/link";
import ProductGrid from "./ProductGrid";
import { breadcrumb, CATEGORIES, inCategory, type Category } from "@/lib/store";

export default function CategoryView({ cat }: { cat: Category }) {
  const crumbs = breadcrumb(cat.slug);
  const subs = CATEGORIES.filter((c) => c.parent === cat.slug && inCategory(c.slug).length > 0);
  const ids = inCategory(cat.slug).map((p) => p.id);
  const href = (slug: string) => (slug === "tienda" ? "/tienda" : `/categoria/${slug}`);
  return (
    <>
      <nav aria-label="Migas de pan" className="wrap crumbs">
        <Link href="/">Inicio</Link>
        {crumbs.slice(0, -1).map((c) => <span key={c.slug}> / <Link href={href(c.slug)}>{c.name}</Link></span>)}
      </nav>
      <section className="wrap stack" style={{ gap: 16, paddingBottom: 24 }}>
        <h1>{cat.name.toLowerCase()}</h1>
        {cat.blurb && <p className="lede">{cat.blurb}</p>}
        {subs.length > 0 && (
          <div className="row scroll-x" style={{ gap: 8 }}>
            {subs.map((s) => <Link key={s.slug} className="chip" href={href(s.slug)}>{s.name}</Link>)}
          </div>
        )}
      </section>
      <section className="wrap" style={{ paddingBottom: 72 }}>
        <ProductGrid ids={ids} />
      </section>
    </>
  );
}
