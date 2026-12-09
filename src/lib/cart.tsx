"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type CartItem = {
  key: string; // sku + aroma + etiqueta
  sku: string;
  aroma?: string; // id de aroma (01..06)
  aromas?: string[]; // muestrario: los 3 sugeridos
  label?: string;
  qty: number;
};

type Cart = {
  items: CartItem[];
  add: (item: Omit<CartItem, "key" | "qty">, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  count: number;
};

const CartContext = createContext<Cart | null>(null);
const STORAGE = "linojaz-cart-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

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

  const add: Cart["add"] = (item, qty = 1) => {
    const key = [item.sku, item.aroma ?? "", (item.aromas ?? []).join("-"), item.label ?? ""].join("|");
    setItems((prev) => {
      const found = prev.find((i) => i.key === key);
      if (found) return prev.map((i) => (i.key === key ? { ...i, qty: Math.min(i.qty + qty, 10) } : i));
      return [...prev, { ...item, key, qty }];
    });
  };

  const value: Cart = {
    items,
    add,
    setQty: (key, qty) => setItems((p) => p.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(qty, 10)) } : i))),
    remove: (key) => setItems((p) => p.filter((i) => i.key !== key)),
    clear: () => setItems([]),
    count: items.reduce((n, i) => n + i.qty, 0),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de CartProvider");
  return ctx;
}
