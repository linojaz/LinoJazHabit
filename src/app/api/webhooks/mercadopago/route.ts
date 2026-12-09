import { NextResponse } from "next/server";
import { getPayment, mpConfigured, verifySignature } from "@/lib/mercadopago";

// Mercado Pago avisa acá cuando cambia un pago. Respondemos 200 rápido y consultamos el pago.
export async function POST(req: Request) {
  const url = new URL(req.url);
  const body = await req.json().catch(() => ({}));
  const type = body?.type ?? url.searchParams.get("type") ?? url.searchParams.get("topic");
  const dataId = String(body?.data?.id ?? url.searchParams.get("data.id") ?? url.searchParams.get("id") ?? "");

  if (type !== "payment" || !dataId) return NextResponse.json({ ok: true, ignored: true });
  if (!verifySignature(req.headers, dataId)) {
    return NextResponse.json({ error: "firma inválida" }, { status: 401 });
  }
  if (!mpConfigured()) return NextResponse.json({ ok: true });

  try {
    const payment = await getPayment(dataId);
    const orderId = payment.external_reference;
    const status = payment.status; // approved | pending | in_process | rejected | refunded | cancelled
    // TODO: actualizar el pedido en la base de datos, mandar el mail de confirmación
    // y, si whatsapp_opt_in, dar de alta a la clienta en Lime para el aviso de recompra.
    console.log("[mp-webhook]", { orderId, status, amount: payment.transaction_amount });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[mp-webhook]", err);
    return NextResponse.json({ error: "error consultando el pago" }, { status: 500 });
  }
}
