"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type CartItem = {
  key: string; // sku + aroma + etiqueta
  sku: string;
  aroma?: string; // id de aroma (01..06)
  aromas?: string[]; // muestrario: los 3 sugeridos
  label?: string;
  variant?: Record<string, string>; // tienda: opciones elegidas (Fragancia, Color…)
  note?: string;
  qty: number;
};

export const MAX_QTY = 99;

type Cart = {
  items: CartItem[];
  add: (item: Omit<CartItem, "key" | "qty">, qty?: number) => void;
  lastAdded: number; // marca de tiempo del último agregado (abre el carrito lateral)
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  /** Reemplaza el carrito entero (link de WhatsApp o "repetir pedido"). */
  replace: (items: Omit<CartItem, "key">[]) => void;
  count: number;
};

const CartContext = createContext<Cart | null>(null);
const STORAGE = "linojaz-cart-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [lastAdded, setLastAdded] = useState(0);

  // El carrito vive en localStorage: se lee después de hidratar para que el HTML del servidor coincida.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE, JSON.stringify(items));
  }, [items, loaded]);

  const keyOf = (item: Omit<CartItem, "key" | "qty">) => {
    const v = item.variant ? Object.entries(item.variant).map(([k, x]) => k + "=" + x).join(";") : "";
    return [item.sku, item.aroma ?? "", (item.aromas ?? []).join("-"), item.label ?? "", v].join("|");
  };

  const add: Cart["add"] = (item, qty = 1) => {
    const key = keyOf(item);
    setLastAdded(Date.now());
    setItems((prev) => {
      const found = prev.find((i) => i.key === key);
      if (found) return prev.map((i) => (i.key === key ? { ...i, qty: Math.min(i.qty + qty, MAX_QTY) } : i));
      return [...prev, { ...item, key, qty }];
    });
  };

  const value: Cart = {
    items,
    add,
    lastAdded,
    setQty: (key, qty) => setItems((p) => p.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(qty, MAX_QTY)) } : i))),
    remove: (key) => setItems((p) => p.filter((i) => i.key !== key)),
    clear: () => setItems([]),
    replace: (list) => setItems(list.map((i) => ({ ...i, key: keyOf(i), qty: Math.max(1, Math.min(i.qty, MAX_QTY)) }))),
    count: items.reduce((n, i) => n + i.qty, 0),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de CartProvider");
  return ctx;
}
