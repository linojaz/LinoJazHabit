"use client";

import { useState } from "react";

/** Formulario de contacto y de arrepentimiento. En el prototipo no se envía: muestra la confirmación. */
export default function ContactForm({ kind }: { kind: "contacto" | "arrepentimiento" }) {
  const [sent, setSent] = useState<string | null>(null);
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSent(kind === "arrepentimiento" ? "AR-" + Date.now().toString(36).toUpperCase() : "ok");
  }
  if (sent) {
    return (
      <div className="sheet pad stack" role="status">
        <strong className="title">{kind === "arrepentimiento" ? `Recibimos tu solicitud · ${sent}` : "¡Gracias! Recibimos tu mensaje."}</strong>
        <span className="small">{kind === "arrepentimiento" ? "Guardá este código. Te escribimos dentro de las 24 h hábiles para coordinar la devolución." : "Te respondemos por mail o WhatsApp."} (Prototipo: todavía no se envía.)</span>
      </div>
    );
  }
  return (
    <form onSubmit={submit} className="stack" style={{ gap: 12, maxWidth: 560 }}>
      <label className="field">Nombre y apellido<input className="input" name="name" required /></label>
      <label className="field">Email<input className="input" name="email" type="email" required /></label>
      <label className="field">Celular<input className="input" name="phone" type="tel" /></label>
      {kind === "arrepentimiento" && <label className="field">Número de pedido<input className="input" name="order" required /></label>}
      <label className="field">{kind === "arrepentimiento" ? "Contanos qué pasó (opcional)" : "Mensaje"}<textarea className="input" name="msg" rows={4} required={kind === "contacto"} /></label>
      <div><button className="btn" type="submit">{kind === "arrepentimiento" ? "Enviar solicitud" : "Enviar"}</button></div>
    </form>
  );
}
