"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { hasStock, type StoreProduct } from "@/lib/store";

/** Botón "Agregar" que aparece sobre la foto de la tarjeta (compra rápida, como en Tiendanube). */
export default function QuickAdd({ p }: { p: StoreProduct }) {
  const { add } = useCart();
  const [done, setDone] = useState(false);
  if (!hasStock(p) || p.price <= 0) return null;
  if (p.options.length) return <Link className="quick" href={`/productos/${p.slug}`} tabIndex={-1}>Elegir opciones</Link>;
  return (
    <button type="button" className="quick" onClick={() => { add({ sku: p.id }, 1); setDone(true); setTimeout(() => setDone(false), 1600); }}>
      {done ? "¡Agregado!" : "Agregar al carrito"}
    </button>
  );
}
