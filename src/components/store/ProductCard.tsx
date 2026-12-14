import Link from "next/link";
import QuickAdd from "./QuickAdd";
import ProductArt, { swatch } from "@/components/ProductArt";
import { productPhotos } from "@/lib/photos";
import { formatPrice, hasStock, minPrice, PROMOS, type StoreProduct } from "@/lib/store";

export default function ProductCard({ p }: { p: StoreProduct }) {
  const price = minPrice(p);
  const colors = p.options.find((o) => /color|textil/i.test(o.name))?.values.map(swatch).filter(Boolean) as string[] | undefined;
  const out = !hasStock(p);
  const photos = productPhotos(p.id);
  return (
    <div className="pcard">
      <div className="pcard-img">
        <Link href={`/productos/${p.slug}`} className="pcard-link" aria-label={p.name}>
        {photos.length ? (
          <>
            <img className="photo" src={photos[0]} alt={p.name} loading="lazy" />
            {photos[1] && <img className="photo photo-alt" src={photos[1]} alt="" loading="lazy" aria-hidden="true" />}
          </>
        ) : <ProductArt kind={p.kind} tone={p.tone} color={colors?.[0]} label={p.name} />}
        </Link>
        <div className="pcard-badges">
          {out && <span className="badge">Sin stock</span>}
          {p.madeToOrder && <span className="badge">A pedido</span>}
          {p.cats.includes("navidad") && <span className="badge badge-cta">Navidad</span>}
        </div>
        <QuickAdd p={p} />
      </div>
      <Link href={`/productos/${p.slug}`} className="pcard-body">
        <span className="pcard-name">{p.name}</span>
        {price > 0 ? (
          <>
            <span className="pcard-price">{p.options.some((o) => o.name === "Gift Set" || o.name === "Nivel") ? "Desde " : ""}{formatPrice(price)}</span>
            <span className="pcard-sub"><strong>{formatPrice(price * (1 - PROMOS.transferOff))}</strong> con transferencia</span>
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
      </Link>
    </div>
  );
}
