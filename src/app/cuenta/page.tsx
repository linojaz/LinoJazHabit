"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ORDERS_KEY, readLS, USER_KEY, writeLS, type SavedOrder } from "@/lib/checkout-state";
import { formatPrice } from "@/lib/store";

type User = { name: string; email: string; phone?: string };

/** Mi cuenta. PROTOTIPO: los datos se guardan solo en este navegador; en producción va con login real. */
export default function Cuenta() {
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<SavedOrder[]>([]);
  const [mode, setMode] = useState<"login" | "registro">("login");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const u = JSON.parse(readLS(USER_KEY, "null"));
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (u?.email) setUser(u);
      setOrders(JSON.parse(readLS(ORDERS_KEY, "[]")));
    } catch {}
    setReady(true);
  }, []);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const u: User = { name: String(f.get("name") ?? "").trim() || String(f.get("email")).split("@")[0], email: String(f.get("email")).trim(), phone: String(f.get("phone") ?? "") || undefined };
    writeLS(USER_KEY, JSON.stringify(u));
    setUser(u);
  }

  if (!ready) return <section className="wrap section"><h1>mi cuenta</h1></section>;

  if (!user) {
    return (
      <section className="wrap section stack" style={{ gap: 20, maxWidth: 520 }}>
        <h1>{mode === "login" ? "iniciá sesión" : "creá tu cuenta"}</h1>
        <div className="row" style={{ gap: 8 }}>
          <button className="chip" aria-pressed={mode === "login"} onClick={() => setMode("login")}>Ya tengo cuenta</button>
          <button className="chip" aria-pressed={mode === "registro"} onClick={() => setMode("registro")}>Soy nueva/o</button>
        </div>
        <form onSubmit={submit} className="stack" style={{ gap: 12 }}>
          {mode === "registro" && <label className="field">Nombre y apellido<input className="input" name="name" required autoComplete="name" /></label>}
          <label className="field">Email<input className="input" name="email" type="email" required autoComplete="email" /></label>
          {mode === "registro" && <label className="field">Celular (WhatsApp)<input className="input" name="phone" type="tel" autoComplete="tel" /></label>}
          <label className="field">Contraseña<input className="input" name="password" type="password" required autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={6} /></label>
          <button className="btn" type="submit">{mode === "login" ? "Ingresar" : "Crear cuenta"}</button>
          {mode === "login" && <button type="button" className="linkbtn" style={{ alignSelf: "flex-start" }}>Olvidé mi contraseña</button>}
        </form>
        <p className="small">Prototipo: la cuenta se guarda solo en este navegador. También podés comprar sin cuenta.</p>
        {orders.length > 0 && <p className="notice">Tenés {orders.length} {orders.length === 1 ? "pedido hecho" : "pedidos hechos"} desde este navegador: ingresá para verlos.</p>}
      </section>
    );
  }

  return (
    <section className="wrap section stack" style={{ gap: 24, maxWidth: 900 }}>
      <div className="row between">
        <h1>hola, {user.name.split(" ")[0].toLowerCase()}</h1>
        <button className="btn btn-ghost btn-sm" onClick={() => { writeLS(USER_KEY, ""); setUser(null); }}>Cerrar sesión</button>
      </div>
      <div className="sheet pad stack" style={{ gap: 6 }}>
        <span className="eyebrow">Tus datos</span>
        <span>{user.name} · {user.email}{user.phone ? ` · ${user.phone}` : ""}</span>
      </div>
      <div className="stack" style={{ gap: 12 }}>
        <h2>mis pedidos</h2>
        {orders.length === 0 ? <p>Todavía no hiciste pedidos. <Link href="/tienda">Ver productos</Link></p> : orders.map((o) => (
          <div key={o.id} className="sheet pad row between" style={{ gap: 12 }}>
            <div className="stack" style={{ gap: 4, flex: "1 1 300px" }}>
              <strong className="title">Pedido {o.id}</strong>
              <span className="small">{o.date} · {o.payment}</span>
              <span style={{ fontSize: 14 }}>{o.items}</span>
            </div>
            <div className="stack" style={{ gap: 4, alignItems: "flex-end" }}>
              <span className="price">{formatPrice(o.total)}</span>
              <span className="tag-ok">{o.status}</span>
              {o.cart && <Link className="btn btn-sm btn-ghost" href={`/recompra?c=${o.cart}`}>Repetir pedido</Link>}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
