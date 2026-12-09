"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart";

const NAV = [
  { href: "/habit", label: "Aromas · HABIT." },
  { href: "/categoria/cesteria", label: "Cestería" },
  { href: "/categoria/mesa-y-bazar", label: "Mesa y bazar" },
  { href: "/categoria/textiles", label: "Textiles" },
  { href: "/categoria/recien-nacido", label: "Recién nacido" },
];

const HABIT_NAV = [
  { href: "/habit/test", label: "Test de aromas" },
  { href: "/habit#coleccion", label: "Elegí tu envase" },
  { href: "/habit/refill", label: "Refills de velas y difusores" },
  { href: "/habit#biblioteca", label: "Biblioteca olfativa" },
];

export default function Header() {
  const path = usePathname();
  const { count } = useCart();
  const inHabit = path.startsWith("/habit");
  return (
    <header style={{ borderBottom: "1px solid var(--line)" }}>
      <div className="title" style={{ background: "var(--oliva)", color: "var(--hueso)", fontSize: 12, letterSpacing: "0.12em", textAlign: "center", padding: "10px 16px", fontWeight: 500 }}>
        ENVÍOS A TODO EL PAÍS · PAGÁS CON MERCADO PAGO
      </div>
      <div className="wrap row" style={{ justifyContent: "space-between", padding: "16px 24px", gap: 16 }}>
        <Link href="/" className="mark" style={{ color: "var(--carbon)", textDecoration: "none", fontSize: 14 }}>LINO JAZ</Link>
        <nav aria-label="Principal" className="row" style={{ gap: "8px 24px", fontFamily: "var(--font-title)", fontSize: 14, fontWeight: 600 }}>
          {NAV.map((n) => {
            const active = path.startsWith(n.href);
            return (
              <Link key={n.href} href={n.href} style={{ textDecoration: "none", color: active ? "var(--oliva)" : "var(--muted)", borderBottom: active ? "2px solid var(--oliva)" : "2px solid transparent", paddingBottom: 2 }}>
                {n.label}
              </Link>
            );
          })}
        </nav>
        <Link href="/carrito" aria-label={`Carrito, ${count} productos`} className="row" style={{ minWidth: 44, minHeight: 44, color: "var(--carbon)", textDecoration: "none", gap: 6, fontFamily: "var(--font-title)", fontWeight: 700, fontSize: 14 }}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 8h14l-1.5 12h-11z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
          {count > 0 && <span>{count}</span>}
        </Link>
      </div>
      {inHabit && (
        <div style={{ borderTop: "1px solid var(--line)" }}>
          <nav aria-label="HABIT" className="wrap row" style={{ padding: "10px 24px", gap: "8px 28px", fontFamily: "var(--font-title)", fontSize: 13, fontWeight: 600 }}>
            {HABIT_NAV.map((n) => (
              <Link key={n.href} href={n.href} style={{ textDecoration: "none" }}>{n.label}</Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
