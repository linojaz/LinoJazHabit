import { notFound } from "next/navigation";
import { CATEGORIES } from "@/lib/categories";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export const instant = false;

export default async function Categoria({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = CATEGORIES.find((c) => c.slug === slug);
  if (!cat) notFound();
  return (
    <section className="wrap section stack" style={{ gap: 24 }}>
      <span className="eyebrow">Lino Jaz</span>
      <h1>{cat.name.toLowerCase()}</h1>
      <p className="lede">{cat.line}</p>
      <div className="sheet pad small">Los productos de esta categoría se cargan en el próximo paso.</div>
    </section>
  );
}
