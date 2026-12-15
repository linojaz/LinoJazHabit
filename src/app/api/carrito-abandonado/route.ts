import { NextResponse } from "next/server";
import { notifyLime } from "@/lib/notify";
import { computeTotals } from "@/lib/pricing";

/**
 * Carrito abandonado: el checkout manda los datos de contacto apenas se completan.
 * Lime recibe el evento y, si en 1 hora no llegó el pago, manda el WhatsApp con el link para retomar;
 * otro a las 24 h. (La espera y el corte cuando se paga los resuelve el flujo de Lime.)
 */
export async function POST(req: Request) {
  let b: { name?: string; email?: string; phone?: string; items?: { sku: string; variant?: Record<string, string>; qty: number }[] };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  const phone = String(b.phone ?? "").replace(/[^\d+]/g, "").slice(0, 20);
  if (phone.length < 8) return NextResponse.json({ ok: false }, { status: 400 });
  const t = computeTotals((b.items ?? []).slice(0, 40));
  const r = await notifyLime({
    orderId: "CARRITO-" + phone.slice(-6),
    status: "carrito_abandonado",
    phone,
    whatsappOptIn: true,
    payload: { name: String(b.name ?? "").slice(0, 120), email: String(b.email ?? "").slice(0, 200), total: t.total, lines: t.lines.map((l) => `${l.qty}× ${l.title}`).join(", ").slice(0, 600) },
  });
  return NextResponse.json({ ok: true, sent: r.sent });
}
