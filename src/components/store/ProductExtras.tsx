"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ProductCard from "./ProductCard";
import { RECENT_KEY } from "./ProductBuy";
import { useCart } from "@/lib/cart";
import { productPhotos } from "@/lib/photos";
import { formatPrice, getStoreProduct, hasStock, minPrice, PROMOS, type StoreProduct } from "@/lib/store";

/** "Para comprar con este producto": se agrega al carrito sin salir de la página. */
export function CrossSell({ list }: { list: StoreProduct[] }) {
  const { add } = useCart();
  const [done, setDone] = useState("");
  if (!list.length) return null;
  return (
    <section className="wrap section-sm stack" style={{ gap: 20 }}>
      <h2>para comprar con este producto</h2>
      <div className="xsell">
        {list.map((x) => {
          const img = productPhotos(x.id)[0];
          const simple = x.options.length === 0 && hasStock(x);
          return (
            <div key={x.id} className="xsell-item">
              <Link href={`/productos/${x.slug}`} className="xsell-img">{img && <img className="photo" src={img} alt={x.name} loading="lazy" />}</Link>
              <div className="stack" style={{ gap: 4, flex: 1, minWidth: 0 }}>
                <Link href={`/productos/${x.slug}`} className="title xsell-name">{x.name}</Link>
                <span className="price" style={{ fontSize: 17 }}>{formatPrice(minPrice(x))}</span>
                <span className="small">{formatPrice(minPrice(x) * (1 - PROMOS.transferOff))} con transferencia</span>
              </div>
              {simple
                ? <button className="btn btn-sm" onClick={() => { add({ sku: x.id }, 1); setDone(x.id); setTimeout(() => setDone(""), 1800); }}>{done === x.id ? "¡Listo!" : "Comprar"}</button>
                : <Link className="btn btn-sm btn-ghost" href={`/productos/${x.slug}`}>Elegir</Link>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** Productos vistos recientemente (se guardan en este navegador). */
export function RecentlyViewed({ current }: { current: string }) {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIds((JSON.parse(localStorage.getItem(RECENT_KEY) || "[]") as string[]).filter((x) => x !== current).slice(0, 4));
    } catch {}
  }, [current]);
  const list = ids.map((id) => getStoreProduct(id)).filter(Boolean) as StoreProduct[];
  if (!list.length) return null;
  return (
    <section className="wrap section-sm stack" style={{ gap: 20, paddingBottom: 72 }}>
      <h2>vistos recientemente</h2>
      <div className="pgrid">{list.map((x) => <ProductCard key={x.id} p={x} />)}</div>
    </section>
  );
}
