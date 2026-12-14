import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ClearCart from "@/components/ClearCart";
import PagoRef from "@/components/PagoRef";

const STATES = {
  exito: {
    eyebrow: "Pago aprobado",
    title: "tu pedido ya está en camino",
    body: "Te mandamos el detalle por mail. Preparamos tu pedido y te avisamos cuando salga.",
    clear: true,
  },
  pendiente: {
    eyebrow: "Pedido recibido",
    title: "estamos esperando el pago",
    body: "Cuando se acredite el pago te avisamos por mail y por WhatsApp, y empezamos a preparar tu pedido.",
    clear: true,
  },
  error: {
    eyebrow: "El pago no se completó",
    title: "probemos de nuevo",
    body: "No se hizo ningún cobro. Tu carrito sigue guardado: podés reintentar con otro medio de pago.",
    clear: false,
  },
} as const;

export function generateStaticParams() {
  return Object.keys(STATES).map((estado) => ({ estado }));
}

export default async function Pago({ params }: { params: Promise<{ estado: string }> }) {
  const { estado } = await params;
  const s = STATES[estado as keyof typeof STATES];
  if (!s) notFound();
  return (
    <section className="wrap section stack" style={{ gap: 18, maxWidth: 760 }}>
      {s.clear && <ClearCart />}
      <span className="eyebrow" style={{ color: estado === "error" ? "var(--oxido)" : "var(--oliva)" }}>
        {s.eyebrow}<Suspense fallback={null}><PagoRef part="ref" /></Suspense>
      </span>
      <h1>{s.title}</h1>
      <p>{s.body}</p>
      <Suspense fallback={null}><PagoRef part="demo" /></Suspense>
      {estado === "exito" && (
        <div className="dark pad stack" style={{ padding: 28, gap: 8 }}>
          <span className="eyebrow">Próximamente</span>
          <div className="title" style={{ fontSize: 20 }}>completá tu tarjeta HABIT y llevate una recarga sin costo</div>
        </div>
      )}
      <div className="row">
        {estado === "error" ? <Link className="btn" href="/checkout">Reintentar el pago</Link> : <><Link className="btn" href="/tienda">Seguir comprando</Link><Link className="btn btn-ghost" href="/cuenta">Ver mis pedidos</Link></>}
      </div>
    </section>
  );
}
