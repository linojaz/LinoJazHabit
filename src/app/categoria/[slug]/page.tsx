import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryView from "@/components/store/CategoryView";
import { CATEGORIES, getCategory } from "@/lib/store";

export function generateStaticParams() {
  return CATEGORIES.filter((c) => c.slug !== "tienda").map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = getCategory((await params).slug);
  return c ? { title: c.name } : {};
}

export default async function Categoria({ params }: { params: Promise<{ slug: string }> }) {
  const cat = getCategory((await params).slug);
  if (!cat || cat.slug === "tienda") notFound();
  return <CategoryView cat={cat} />;
}
