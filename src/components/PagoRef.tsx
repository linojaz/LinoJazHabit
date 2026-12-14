"use client";

import { useSearchParams } from "next/navigation";

export default function PagoRef({ part }: { part: "ref" | "demo" }) {
  const sp = useSearchParams();
  if (part === "ref") {
    const ref = sp.get("external_reference");
    return ref ? <> · Pedido {ref}</> : null;
  }
  return sp.get("demo") ? <p className="sheet pad small">Modo demo: Mercado Pago no está conectado todavía, así que no se cobró nada.</p> : null;
}
