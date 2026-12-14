"use client";

import { useSearchParams } from "next/navigation";

export default function PagoRef({ part }: { part: "ref" | "demo" }) {
  const sp = useSearchParams();
  if (part === "ref") {
    const ref = sp.get("external_reference");
    return ref ? <> · Pedido {ref}</> : null;
  }
  if (sp.get("transferencia")) {
    return (
      <div className="sheet pad stack" style={{ gap: 6 }}>
        <strong className="title">Datos para transferir</strong>
        <span>CBU / alias: <em>a completar por Lino Jaz</em></span>
        <span className="small">Enviá el comprobante por WhatsApp con tu número de pedido. Tenés 48 h; después el pedido se cancela.</span>
      </div>
    );
  }
  return sp.get("demo") ? <p className="sheet pad small">Modo demo: Mercado Pago no está conectado todavía, así que no se cobró nada.</p> : null;
}
