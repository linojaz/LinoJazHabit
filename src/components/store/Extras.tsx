"use client";

import { waLink } from "@/lib/contact";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart";
import { ABANDON_KEY, readLS, writeLS } from "@/lib/checkout-state";
import { go } from "@/lib/nav";
import { useRouter } from "next/navigation";

const COOKIES = "linojaz-cookies-ok";

/** Botón flotante de WhatsApp y aviso de cookies. */
export default function Extras() {
  const [cookies, setCookies] = useState(false);
  const [remind, setRemind] = useState(false);
  const { count } = useCart();
  const path = usePathname();
  const router = useRouter();
  useEffect(() => {
    // Carrito abandonado: si salió del checkout sin pagar y vuelve, le ofrecemos retomarlo.
    // En la tienda real, además, Lime le escribe por WhatsApp a la hora y a las 24 h.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRemind(!!readLS(ABANDON_KEY) && count > 0 && !path.startsWith("/checkout"));
  }, [count, path]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    try { setCookies(!localStorage.getItem(COOKIES)); } catch {}
  }, []);
  return (
    <>
      <a href={waLink("Hola Lino Jaz! Tengo una consulta")} target="_blank" rel="noreferrer" className="wa" aria-label="Escribinos por WhatsApp">
        <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>
      </a>
      {remind && (
        <div className="remind" role="status">
          <div className="stack" style={{ gap: 2 }}>
            <strong className="title" style={{ fontSize: 15, color: "var(--carbon)" }}>Te guardamos tu carrito</strong>
            <span className="small">Quedó a medio camino. ¿Lo terminamos?</span>
          </div>
          <button className="btn btn-sm btn-cta" onClick={() => { setRemind(false); go(router, "/checkout"); }}>Retomar compra</button>
          <button className="remind-x" aria-label="Cerrar" onClick={() => { writeLS(ABANDON_KEY, ""); setRemind(false); }}>×</button>
        </div>
      )}
      {cookies && (
        <div className="cookies" role="region" aria-label="Aviso de cookies">
          <span>Usamos cookies para que la tienda funcione y para recordar tu carrito.</span>
          <button className="btn btn-sm" onClick={() => { try { localStorage.setItem(COOKIES, "1"); } catch {} setCookies(false); }}>Entendido</button>
        </div>
      )}
    </>
  );
}
