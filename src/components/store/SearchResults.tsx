"use client";

import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";
import ProductGrid from "./ProductGrid";
import { searchProducts } from "@/lib/store";
import { go } from "@/lib/nav";

export default function SearchResults() {
  const sp = useSearchParams();
  const router = useRouter();
  const q = sp.get("q") ?? "";
  const [value, setValue] = useState(q);
  const results = searchProducts(q);
  return (
    <>
      <h1>{q ? <>resultados para «{q}»</> : "buscar"}</h1>
      <form role="search" className="row" style={{ gap: 8, flexWrap: "nowrap", maxWidth: 560 }} onSubmit={(e) => { e.preventDefault(); if (value.trim()) go(router, `/buscar/?q=${encodeURIComponent(value.trim())}`); }}>
        <input className="input" style={{ flex: 1, minWidth: 0 }} value={value} onChange={(e) => setValue(e.target.value)} placeholder="Vela, difusor, verbena…" aria-label="Buscar productos" />
        <button className="btn" type="submit">Buscar</button>
      </form>
      {q && results.length === 0 && (
        <div className="stack"><p>No encontramos productos para tu búsqueda.</p><div><Link className="btn btn-ghost" href="/tienda">Ver toda la tienda</Link></div></div>
      )}
      {results.length > 0 && <ProductGrid key={q} ids={results.map((p) => p.id)} />}
    </>
  );
}
