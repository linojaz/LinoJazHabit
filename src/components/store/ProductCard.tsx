import Link from "next/link";
import ProductArt, { swatch } from "@/components/ProductArt";
import { formatPrice, hasStock, minPrice, PROMOS, type StoreProduct } from "@/lib/store";

export default function ProductCard({ p }: { p: StoreProduct }) {
  const price = minPrice(p);
  const colors = p.options.find((o) => /color|textil/i.test(o.name))?.values.map(swatch).filter(Boolean) as string[] | undefined;
  const out = !hasStock(p);
  return (
    <Link href={`/productos/${p.slug}`} className="pcard">
      <div className="pcard-img">
        <ProductArt kind={p.kind} tone={p.tone} color={colors?.[0]} label={p.name} />
        <div className="pcard-badges">
          {out && <span className="badge">Sin stock</span>}
          {p.madeToOrder && <span className="badge">A pedido</span>}
          {p.cats.includes("navidad") && <span className="badge badge-cta">Navidad</span>}
        </div>
      </div>
      <div className="pcard-body">
        <span className="pcard-name">{p.name}</span>
        {price > 0 ? (
          <>
            <span className="pcard-price">{p.options.some((o) => o.name === "Gift Set" || o.name === "Nivel") ? "Desde " : ""}{formatPrice(price)}</span>
            <span className="pcard-sub">{formatPrice(price * (1 - PROMOS.transferOff))} con transferencia</span>
            <span className="pcard-sub">{PROMOS.installments} cuotas sin interés de {formatPrice(price / PROMOS.installments)}</span>
          </>
        ) : (
          <span className="pcard-price">A consultar</span>
        )}
        {colors && colors.length > 1 && (
          <span className="row" style={{ gap: 6 }} aria-label="Colores disponibles">
            {colors.map((c) => <span key={c} className="dot" style={{ background: c }} />)}
          </span>
        )}
      </div>
    </Link>
  );
}
