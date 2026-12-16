"use client";

// "Tu pedido de siempre": la página que abre el aviso de recompra de WhatsApp (Lime) o el botón "Repetir" de Mi cuenta.
// Link: /recompra/?c=<carrito>&n=<nombre>. En la tienda real Lime manda ?p=<pedido>&t=<token> y el servidor arma el carrito.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ProductArt from "@/components/ProductArt";
import { useCart } from "@/lib/cart";
import { decodeCart, type LinkItem } from "@/lib/cart-link";
import { findProfile, readLS, USER_KEY, type Profile } from "@/lib/checkout-state";
import { go } from "@/lib/nav";
import { computeTotals } from "@/lib/pricing";
import { formatPrice, PROMOS } from "@/lib/store";
import { waLink } from "@/lib/contact";

export default function Reorder() {
  const { replace } = useCart();
  const router = useRouter();
  const [items, setItems] = useState<LinkItem[] | null>(null);
  const [name, setName] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    let user: { name?: string; phone?: string } = {};
    try { user = JSON.parse(readLS(USER_KEY, "{}")); } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(decodeCart(q.get("c")));
    setName((q.get("n") ?? user.name ?? "").split(" ")[0].slice(0, 40));
    if (user.phone) setProfile(findProfile(user.phone));
  }, []);

  if (items === null) return <section className="wrap section" aria-busy="true" />;
  if (items.length === 0) {
    return (
      <section className="wrap section stack" style={{ maxWidth: 720 }}>
        <h1>no encontramos el pedido</h1>
        <p>El link venció o le falta una parte. Escribinos y te lo armamos de nuevo.</p>
        <div className="row"><a className="btn btn-cta" href={waLink("Hola, quiero repetir mi pedido")} target="_blank" rel="noreferrer">Escribir por WhatsApp</a><Link className="btn btn-ghost" href="/tienda">Ver la tienda</Link></div>
      </section>
    );
  }

  const t = computeTotals(items);
  const transfer = computeTotals(items, { payment: "transferencia" }).total;
  const open = (path: string) => { replace(items); go(router, path); };
  const address = profile && [profile.street, profile.number, profile.city].filter(Boolean).join(" ");

  return (
    <section className="wrap section stack reorder" style={{ gap: 28, maxWidth: 760 }}>
      <div className="stack" style={{ gap: 8 }}>
        <span className="eyebrow">Tu pedido de siempre</span>
        <h1>{name ? `hola ${name.toLowerCase()}, ¿lo repetimos?` : "¿lo repetimos?"}</h1>
        <p className="lede">Está todo listo. Pagás y lo preparamos hoy mismo.</p>
      </div>

      <div className="sheet pad"><ul className="lines">
        {t.lines.map((l, i) => (
          <li key={i}>
            <div className="line-img">{l.img ? <img className="photo" src={l.img} alt="" /> : <ProductArt kind={l.kind} tone={l.tone} label="" />}</div>
            <div className="stack" style={{ gap: 4, flex: 1, minWidth: 0 }}>
              <span className="title" style={{ fontSize: 15 }}>{l.title}</span>
              {l.detail && <span className="small">{l.detail}</span>}
              <span className="small">Cantidad: {l.qty}</span>
            </div>
            <span className="title" style={{ fontSize: 15, whiteSpace: "nowrap" }}>{formatPrice(l.unitPrice * l.qty)}</span>
          </li>
        ))}
      </ul></div>

      <div className="stack" style={{ gap: 6 }}>
        <div className="row between title" style={{ fontSize: 22 }}><span>Total</span><span>{formatPrice(t.total)}</span></div>
        <span className="small" style={{ fontSize: 14 }}>{formatPrice(transfer)} con transferencia · {PROMOS.installments} cuotas sin interés de {formatPrice(t.total / PROMOS.installments)}{t.freeShipping ? " · Envío gratis" : ""}</span>
        {address && <span className="small" style={{ fontSize: 14 }}>Lo mandamos a {address}, como la última vez.</span>}
      </div>

      <div className="stack" style={{ gap: 10 }}>
        <button className="btn btn-cta btn-lg" onClick={() => open("/checkout?rapido=1")}>Pagar {formatPrice(t.total)}</button>
        <div className="row" style={{ gap: 10 }}>
          <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => open("/carrito")}>Cambiar algo</button>
          <a className="btn btn-wa" style={{ flex: 1 }} href={waLink("Hola, quiero cambiar mi pedido de siempre")} target="_blank" rel="noreferrer">Consultar por WhatsApp</a>
        </div>
      </div>
    </section>
  );
}
