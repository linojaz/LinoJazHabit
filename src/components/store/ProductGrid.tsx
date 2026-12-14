"use client";

import { useMemo, useState } from "react";
import ProductCard from "./ProductCard";
import { AROMA_LIBRARY, getCategory, hasStock, minPrice, PRODUCTS, type StoreProduct } from "@/lib/store";

type Sort = "relevancia" | "precio-asc" | "precio-desc" | "nombre";
const KINDS: { id: string; label: string }[] = [
  { id: "vela", label: "Velas" }, { id: "difusor", label: "Difusores" }, { id: "spray", label: "Home sprays" },
  { id: "set", label: "Gift sets" }, { id: "manta", label: "Mantas" }, { id: "cesta", label: "Cestas y canastos" },
  { id: "bandeja", label: "Bandejas y bases" }, { id: "yeso", label: "Yeso" }, { id: "cuadro", label: "Cuadros" },
];

export default function ProductGrid({ ids, showFilters = true }: { ids: string[]; showFilters?: boolean }) {
  const all = useMemo(() => ids.map((id) => PRODUCTS.find((p) => p.id === id)).filter(Boolean) as StoreProduct[], [ids]);
  const [sort, setSort] = useState<Sort>("relevancia");
  const [kinds, setKinds] = useState<string[]>([]);
  const [aromas, setAromas] = useState<string[]>([]);
  const [onlyStock, setOnlyStock] = useState(false);
  const [max, setMax] = useState<number | "">("");
  const [open, setOpen] = useState(false);

  const availableKinds = KINDS.filter((k) => all.some((p) => p.kind === k.id));
  const availableAromas = AROMA_LIBRARY.filter((a) => all.some((p) => p.cats.includes(a.slug)));

  const list = useMemo(() => {
    let l = all.filter((p) =>
      (!kinds.length || kinds.includes(p.kind)) &&
      (!aromas.length || aromas.some((a) => p.cats.includes(a))) &&
      (!onlyStock || hasStock(p)) &&
      (max === "" || minPrice(p) <= max));
    if (sort === "precio-asc") l = [...l].sort((a, b) => minPrice(a) - minPrice(b));
    if (sort === "precio-desc") l = [...l].sort((a, b) => minPrice(b) - minPrice(a));
    if (sort === "nombre") l = [...l].sort((a, b) => a.name.localeCompare(b.name, "es"));
    return l;
  }, [all, kinds, aromas, onlyStock, max, sort]);

  const toggle = (arr: string[], set: (v: string[]) => void, v: string) => set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const active = kinds.length + aromas.length + (onlyStock ? 1 : 0) + (max !== "" ? 1 : 0);

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <span className="small" style={{ fontSize: 14 }}>{list.length} {list.length === 1 ? "producto" : "productos"}</span>
        <div className="row" style={{ gap: 8 }}>
          {showFilters && (
            <button className="btn btn-ghost btn-sm" aria-expanded={open} onClick={() => setOpen(!open)}>
              Filtrar{active ? ` (${active})` : ""}
            </button>
          )}
          <label className="row small" style={{ gap: 8 }}>
            <span className="sr-only">Ordenar</span>
            <select className="input select" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="relevancia">Destacados</option>
              <option value="precio-asc">Precio: menor a mayor</option>
              <option value="precio-desc">Precio: mayor a menor</option>
              <option value="nombre">Nombre A–Z</option>
            </select>
          </label>
        </div>
      </div>

      {showFilters && open && (
        <div className="sheet pad filters">
          {availableKinds.length > 1 && (
            <fieldset><legend>Tipo de producto</legend>
              <div className="row" style={{ gap: 8 }}>
                {availableKinds.map((k) => <button key={k.id} className="chip" aria-pressed={kinds.includes(k.id)} onClick={() => toggle(kinds, setKinds, k.id)}>{k.label}</button>)}
              </div>
            </fieldset>
          )}
          {availableAromas.length > 0 && (
            <fieldset><legend>Aroma</legend>
              <div className="row" style={{ gap: 8 }}>
                {availableAromas.map((a) => <button key={a.slug} className="chip" aria-pressed={aromas.includes(a.slug)} onClick={() => toggle(aromas, setAromas, a.slug)}>{a.name}</button>)}
              </div>
            </fieldset>
          )}
          <fieldset><legend>Precio máximo</legend>
            <div className="row" style={{ gap: 8 }}>
              {[15000, 30000, 50000, 100000].map((m) => <button key={m} className="chip" aria-pressed={max === m} onClick={() => setMax(max === m ? "" : m)}>Hasta ${m.toLocaleString("es-AR")}</button>)}
            </div>
          </fieldset>
          <label className="row" style={{ gap: 8, fontFamily: "var(--font-title)", fontSize: 14 }}>
            <input type="checkbox" checked={onlyStock} onChange={(e) => setOnlyStock(e.target.checked)} style={{ width: 18, height: 18, accentColor: "var(--oliva)" }} />
            Solo con stock
          </label>
          {active > 0 && <div><button className="linkbtn" onClick={() => { setKinds([]); setAromas([]); setOnlyStock(false); setMax(""); }}>Borrar filtros</button></div>}
        </div>
      )}

      {list.length === 0
        ? <p>No hay productos con esos filtros.</p>
        : <div className="pgrid">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
    </div>
  );
}

export function categoryName(slug: string) {
  return getCategory(slug)?.name ?? slug;
}
