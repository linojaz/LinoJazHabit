"use client";

import { useEffect, useState } from "react";
import { waLink } from "@/lib/contact";

const KEY = "linojaz-ritual";
type State = { product: "vela" | "difusor"; sessions: number[]; start?: number };
const VELA_HOURS = 45; // promedio de 40 a 50 h
const HOURS_PER_SESSION = 2.5;
const DIFUSOR_DAYS = 30; // SUPUESTO: duración sin probar

/** Contador del ritual: cada toque suma un encendido; avisa cuando se está por terminar. */
export default function RitualCounter() {
  const [s, setS] = useState<State>({ product: "vela", sessions: [] });
  const [now, setNow] = useState(0);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(Date.now());
    try { const v = localStorage.getItem(KEY); if (v) setS(JSON.parse(v)); } catch {}
  }, []);
  function save(n: State) { setS(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} }

  const vela = s.product === "vela";
  const used = vela ? s.sessions.length * HOURS_PER_SESSION : s.start ? Math.max(0, Math.floor((now - s.start) / 86400000)) : 0;
  const total = vela ? VELA_HOURS : DIFUSOR_DAYS;
  const pct = Math.min(100, (used / total) * 100);
  const near = pct >= 80;

  return (
    <div className="counter">
      <div className="stack" style={{ gap: 10 }}>
        <span className="eyebrow">Contador del ritual</span>
        <h2>{vela ? "¿la encendiste?" : "¿pusiste las varillas?"}</h2>
        <div className="row" style={{ gap: 8 }} role="radiogroup" aria-label="Producto">
          <button className="chip" aria-pressed={vela} onClick={() => save({ product: "vela", sessions: [] })}>Vela</button>
          <button className="chip" aria-pressed={!vela} onClick={() => save({ product: "difusor", sessions: [] })}>Difusor</button>
        </div>
        {vela ? (
          <button className="btn btn-cta counter-btn" onClick={() => save({ ...s, sessions: [...s.sessions, Date.now()] })}>Encendí mi vela</button>
        ) : (
          <button className="btn btn-cta counter-btn" disabled={!!s.start} onClick={() => save({ ...s, start: Date.now() })}>{s.start ? "Contando los días" : "Di vuelta las varillas"}</button>
        )}
        {(s.sessions.length > 0 || s.start) && <button className="linkbtn" style={{ alignSelf: "flex-start" }} onClick={() => save({ product: s.product, sessions: [] })}>Empezar de nuevo</button>}
      </div>
      <div className="stack" style={{ gap: 10 }}>
        <div className="counter-num"><strong>{vela ? used.toFixed(1).replace(".", ",") : used}</strong> / {total} {vela ? "horas" : "días"}</div>
        <div className="bar"><span style={{ width: `${pct}%` }} /></div>
        <span className="small">{vela ? `${s.sessions.length} encendidos de unas ${HOURS_PER_SESSION.toString().replace(".", ",")} h.` : "La duración del difusor es estimada."} En la tienda real este contador vive en el chat de WhatsApp.</span>
        {near && (
          <div className="notice stack" style={{ gap: 8 }}>
            <strong>Tu aroma está por terminarse.</strong>
            <a className="btn btn-sm" href={waLink("Hola! Quiero recargar mi aroma")} target="_blank" rel="noreferrer">Pedir mi recarga</a>
          </div>
        )}
      </div>
    </div>
  );
}
