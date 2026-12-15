import { productPhotos } from "@/lib/photos";
import { getCategory, minPrice, PRODUCTS, hasStock } from "@/lib/store";

export const dynamic = "force-static";

/**
 * Catálogo abierto para asistentes de IA y buscadores (ChatGPT, Gemini, Google Shopping):
 * nombre, descripción, precio, stock, categorías y fotos de cada producto, en un solo archivo.
 */
export function GET() {
  const site = process.env.SITE_URL ?? "https://www.linojaz.com";
  const items = PRODUCTS.filter((p) => p.price > 0).map((p) => ({
    id: p.id,
    title: p.name,
    url: `${site}/productos/${p.slug}`,
    description: [p.tagline, ...p.desc].filter(Boolean).join(" "),
    details: p.details ?? [],
    price: { amount: minPrice(p), currency: "ARS" },
    availability: hasStock(p) ? "in_stock" : "out_of_stock",
    categories: p.cats.map((c) => getCategory(c)?.name ?? c),
    options: p.options,
    images: productPhotos(p.id).map((src) => site + src),
    brand: "Lino Jaz",
    origin: "Córdoba, Argentina",
  }));
  return Response.json({ store: "Lino Jaz", currency: "ARS", country: "AR", updated: new Date().toISOString().slice(0, 10), items });
}
