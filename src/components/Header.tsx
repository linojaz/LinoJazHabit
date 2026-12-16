"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { go } from "@/lib/nav";
import CartDrawer from "@/components/store/CartDrawer";

type Item = { href: string; label: string };
type Column = { title: string; items: Item[] };

const ELEGI: Column[] = [
  { title: "Por producto", items: [
    { href: "/categoria/velas-aromaticas", label: "Velas aromáticas" },
    { href: "/categoria/difusores", label: "Difusores" },
    { href: "/categoria/home-sprays", label: "Home sprays" },
    { href: "/categoria/cesteria-nordica", label: "Cestería nórdica" },
    { href: "/categoria/textiles", label: "Textiles" },
    { href: "/categoria/home", label: "Home" },
  ] },
  { title: "Por aromas", items: [
    { href: "/categoria/verbena", label: "Verbena" },
    { href: "/categoria/flores-blancas", label: "Flores Blancas" },
    { href: "/categoria/gardenia", label: "Gardenia" },
    { href: "/categoria/vainilla-coco", label: "Vainilla & Coco" },
    { href: "/categoria/wanama", label: "Wanama" },
    { href: "/categoria/bouquet-cher", label: "Bouquet Cher" },
  ] },
  { title: "Por ambiente", items: [
    { href: "/categoria/living", label: "Living" },
    { href: "/categoria/comedor", label: "Comedor" },
    { href: "/categoria/dormitorio", label: "Dormitorio" },
  ] },
  { title: "Regalos y empresas", items: [
    { href: "/categoria/gift-sets", label: "Gift sets" },
    { href: "/productos/a-tu-manera-gift-set-personalizado", label: "Regalos personalizados" },
    { href: "/categoria/navidad", label: "Navidad" },
    { href: "/categoria/regalos-corporativos", label: "Regalos corporativos" },
    { href: "/categoria/pedidos-mayoristas", label: "Compras mayoristas" },
  ] },
];

const INFO: Item[] = [
  { href: "/pagina/nosotras", label: "Nosotras" },
  { href: "/pagina/como-comprar", label: "Cómo comprar" },
  { href: "/pagina/envios", label: "Envíos" },
  { href: "/pagina/cambios-y-devoluciones", label: "Cambios y devoluciones" },
  { href: "/pagina/cuidado-de-productos", label: "Cuidado de productos" },
  { href: "/pagina/mayoristas", label: "Mayoristas" },
  { href: "/pagina/contacto", label: "Contacto" },
];

const HABIT_NAV: Item[] = [
  { href: "/habit/test", label: "Test de aromas" },
  { href: "/habit#coleccion", label: "Elegí tu envase" },
  { href: "/habit/refill", label: "Refills de velas y difusores" },
  { href: "/habit#biblioteca", label: "Biblioteca olfativa" },
];

const ANNOUNCEMENTS = ["Bajá el ritmo", "10% menos pagando con transferencia", "3 cuotas sin interés", "Envío gratis superando los $100.000", "Envíos a todo el país"];

function Icon({ d, size = 22 }: { d: string; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
}

export default function Header() {
  const path = usePathname();
  const router = useRouter();
  const { count, lastAdded } = useCart();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [q, setQ] = useState("");
  const [ann, setAnn] = useState(0);
  const inHabit = path.startsWith("/habit");

  useEffect(() => {
    const t = setInterval(() => setAnn((a) => (a + 1) % ANNOUNCEMENTS.length), 4000);
    return () => clearInterval(t);
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { if (lastAdded) setCartOpen(true); }, [lastAdded]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setMenu(false); setSearch(false); }, [path]);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    if (q.trim()) go(router, `/buscar/?q=${encodeURIComponent(q.trim())}`);
  }

  // En el checkout la cabecera es mínima: logo y "compra segura", sin menús que distraigan.
  if (path.includes("/checkout")) {
    return (
      <header className="co-hdr">
        <div className="co-hdr-in">
          <Link href="/" className="mark logo">LINO JAZ</Link>
          <span className="co-hdr-safe"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg> Compra segura</span>
        </div>
      </header>
    );
  }

  return (
    <header className="hdr">
      <div className="ann" aria-live="polite">
        <span className="ann-wide">{ANNOUNCEMENTS.slice(0, 3).join("  ·  ")}  ·  Envíos a todo el país</span>
        <span className="ann-narrow">{ANNOUNCEMENTS[ann]}</span>
      </div>
      <div className="wrap hdr-bar">
        <button className="iconbtn only-mobile" aria-label="Abrir menú" aria-expanded={menu} onClick={() => setMenu(true)}>
          <Icon d="M4 7h16M4 12h16M4 17h16" />
        </button>
        <Link href="/" className="mark logo">LINO JAZ</Link>

        <nav aria-label="Principal" className="mainnav only-desktop">
          <Link href="/">Inicio</Link>
          <div className="dd">
            <Link href="/tienda" className="dd-trigger">Elegí</Link>
            <div className="dd-panel mega">
              {ELEGI.map((col) => (
                <div key={col.title} className="stack" style={{ gap: 8 }}>
                  <span className="eyebrow">{col.title}</span>
                  {col.items.map((i) => <Link key={i.href} href={i.href}>{i.label}</Link>)}
                </div>
              ))}
              <div className="stack" style={{ gap: 8 }}>
                <span className="eyebrow">Todo</span>
                <Link href="/tienda">Ver toda la tienda</Link>
                <Link href="/categoria/los-mas-elegidos">Los más elegidos</Link>
              </div>
            </div>
          </div>
          <Link href="/habit" className={inHabit ? "on" : ""}>HABIT.</Link>
          <Link href="/pagina/guia-de-aromas">Guía de aromas</Link>
          <div className="dd">
            <button className="dd-trigger" type="button">Info</button>
            <div className="dd-panel">
              {INFO.map((i) => <Link key={i.href} href={i.href}>{i.label}</Link>)}
            </div>
          </div>
        </nav>

        <div className="row hdr-icons" style={{ gap: 4 }}>
          <button className="iconbtn" aria-label="Buscar" aria-expanded={search} onClick={() => setSearch(!search)}>
            <Icon d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
          </button>
          <Link className="iconbtn" href="/cuenta" aria-label="Mi cuenta"><Icon d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></Link>
          <button className="iconbtn" aria-label={`Carrito, ${count} productos`} onClick={() => setCartOpen(true)}>
            <Icon d="M5 8h14l-1.5 12h-11zM9 8V6a3 3 0 0 1 6 0v2" />
            {count > 0 && <span className="count">{count}</span>}
          </button>
        </div>
      </div>

      {search && (
        <form className="wrap searchbar" onSubmit={submitSearch} role="search">
          <input className="input" autoFocus placeholder="¿Qué estás buscando?" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar productos" />
          <button className="btn" type="submit">Buscar</button>
        </form>
      )}

      {inHabit && (
        <div className="subnav">
          <nav aria-label="HABIT" className="wrap row scroll-x" style={{ gap: "8px 28px" }}>
            {HABIT_NAV.map((n) => <Link key={n.href} href={n.href}>{n.label}</Link>)}
          </nav>
        </div>
      )}

      {menu && (
        <div className="drawer-bg" onClick={() => setMenu(false)}>
          <aside className="drawer drawer-left" onClick={(e) => e.stopPropagation()} aria-label="Menú">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <span className="mark">LINO JAZ</span>
              <button className="iconbtn" aria-label="Cerrar menú" onClick={() => setMenu(false)}><Icon d="M6 6l12 12M18 6L6 18" /></button>
            </div>
            <Link href="/" className="mlink">Inicio</Link>
            <Link href="/tienda" className="mlink">Toda la tienda</Link>
            {ELEGI.map((col) => (
              <details key={col.title} className="acc">
                <summary>{col.title}</summary>
                <div className="stack" style={{ gap: 10 }}>{col.items.map((i) => <Link key={i.href} href={i.href}>{i.label}</Link>)}</div>
              </details>
            ))}
            <Link href="/habit" className="mlink">HABIT.</Link>
            <Link href="/pagina/guia-de-aromas" className="mlink">Guía de aromas</Link>
            <details className="acc">
              <summary>Info</summary>
              <div className="stack" style={{ gap: 10 }}>{INFO.map((i) => <Link key={i.href} href={i.href}>{i.label}</Link>)}</div>
            </details>
            <Link href="/cuenta" className="mlink">Mi cuenta</Link>
          </aside>
        </div>
      )}

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </header>
  );
}
