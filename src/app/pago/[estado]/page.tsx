import Link from "next/link";
import { notFound } from "next/navigation";
import ClearCart from "@/components/ClearCart";

const STATES = {
  exito: {
    eyebrow: "Pago aprobado",
    title: "tu pedido ya está en camino",
    body: "Te mandamos el detalle por mail. Preparamos tu pedido y te avisamos cuando salga.",
    clear: true,
  },
  pendiente: {
    eyebrow: "Pago pendiente",
    title: "estamos esperando la confirmación",
    body: "Mercado Pago todavía está procesando tu pago. Te avisamos por mail apenas se acredite.",
    clear: true,
  },
  error: {
    eyebrow: "El pago no se completó",
    title: "probemos de nuevo",
    body: "No se hizo ningún cobro. Tu carrito sigue guardado: podés reintentar con otro medio de pago.",
    clear: false,
  },
} as const;

export const instant = false;

export default async function Pago({ params, searchParams }: { params: Promise<{ estado: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { estado } = await params;
  const sp = await searchParams;
  const s = STATES[estado as keyof typeof STATES];
  if (!s) notFound();
  const ref = sp.external_reference;
  return (
    <section className="wrap section stack" style={{ gap: 18, maxWidth: 760 }}>
      {s.clear && <ClearCart />}
      <span className="eyebrow" style={{ color: estado === "error" ? "var(--oxido)" : "var(--oliva)" }}>
        {s.eyebrow}{ref ? ` · Pedido ${ref}` : ""}
      </span>
      <h1>{s.title}</h1>
      <p>{s.body}</p>
      {sp.demo && <p className="sheet pad small">Modo demo: Mercado Pago no está conectado todavía, así que no se cobró nada.</p>}
      {estado === "exito" && (
        <div className="dark pad stack" style={{ padding: 28, gap: 8 }}>
          <span className="eyebrow">Próximamente</span>
          <div className="title" style={{ fontSize: 20 }}>completá tu tarjeta HABIT y llevate una recarga sin costo</div>
        </div>
      )}
      <div className="row">
        {estado === "error" ? <Link className="btn" href="/checkout">Reintentar el pago</Link> : <Link className="btn" href="/habit">Volver a HABIT.</Link>}
      </div>
    </section>
  );
}
