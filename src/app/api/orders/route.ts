import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { buildLines, total, type OrderItemInput } from "@/lib/order";
import { createPreference, mpConfigured } from "@/lib/mercadopago";

/**
 * Pedidos que entran desde Lime (WhatsApp): crea el pedido en la web y devuelve el link de pago.
 * Protegido con ORDERS_API_TOKEN (Authorization: Bearer ...).
 * TODO: guardar el pedido en la base de datos con estado "recibido" y canal "whatsapp".
 */
export async function POST(req: Request) {
  const token = process.env.ORDERS_API_TOKEN;
  const auth = req.headers.get("authorization") ?? "";
  if (!token || auth.length !== `Bearer ${token}`.length || !crypto.timingSafeEqual(Buffer.from(auth), Buffer.from(`Bearer ${token}`))) {
    return NextResponse.json({ error: "no autorizado" }, { status: 401 });
  }
  const body = await req.json().catch(() => null) as { items?: OrderItemInput[]; customer?: { name?: string; email?: string; phone?: string; delivery?: string; address?: string } } | null;
  const { lines, errors } = buildLines(body?.items ?? []);
  if (errors.length) return NextResponse.json({ error: errors[0] }, { status: 400 });
  const c = body?.customer ?? {};
  if (!c.name || !c.phone) return NextResponse.json({ error: "faltan nombre o celular" }, { status: 400 });

  const orderId = "LJ-" + Date.now().toString(36).toUpperCase() + "-" + crypto.randomBytes(2).toString("hex").toUpperCase();
  const siteUrl = process.env.SITE_URL ?? new URL(req.url).origin;
  if (!mpConfigured()) return NextResponse.json({ orderId, status: "recibido", total: total(lines), payUrl: null, demo: true });

  const payUrl = await createPreference({
    orderId,
    items: lines.map((l) => ({ id: l.sku, title: l.title, description: l.description, quantity: l.qty, unit_price: l.unitPrice })),
    payer: { name: String(c.name), email: String(c.email ?? "") },
    siteUrl,
    metadata: { order_id: orderId, channel: "whatsapp", phone: String(c.phone), delivery: String(c.delivery ?? ""), address: String(c.address ?? ""), whatsapp_opt_in: true },
  });
  return NextResponse.json({ orderId, status: "recibido", total: total(lines), payUrl });
}
