import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { buildLines, total, type OrderItemInput } from "@/lib/order";
import { createPreference, mpConfigured } from "@/lib/mercadopago";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  let body: { items?: OrderItemInput[]; buyer?: Record<string, unknown> };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  }

  const { lines, errors } = buildLines(body.items ?? []);
  if (errors.length) return NextResponse.json({ error: errors[0] }, { status: 400 });

  const b = body.buyer ?? {};
  const name = String(b.name ?? "").trim().slice(0, 120);
  const email = String(b.email ?? "").trim().slice(0, 200);
  const phone = String(b.phone ?? "").trim().slice(0, 40);
  if (!name || !EMAIL.test(email) || !phone) {
    return NextResponse.json({ error: "Revisá tu nombre, email y celular." }, { status: 400 });
  }

  const orderId = "LJ-" + Date.now().toString(36).toUpperCase() + "-" + crypto.randomBytes(2).toString("hex").toUpperCase();
  const siteUrl = process.env.SITE_URL ?? new URL(req.url).origin;

  // TODO: guardar el pedido en la base de datos (estado "pendiente") antes de redirigir.
  const metadata = {
    order_id: orderId,
    delivery: ["correo", "andreani", "cordoba"].includes(String(b.delivery)) ? String(b.delivery) : "correo",
    zip: String(b.zip ?? "").slice(0, 10),
    address: String(b.address ?? "").slice(0, 200),
    phone,
    whatsapp_opt_in: b.whatsappOptIn === true,
    lines: lines.map((l) => `${l.qty}× ${l.description}`).join(" | ").slice(0, 900),
  };

  if (!mpConfigured()) {
    // Modo demo: sin credenciales de Mercado Pago no se cobra nada.
    return NextResponse.json({ redirect: `/pago/exito?demo=1&external_reference=${orderId}`, orderId, total: total(lines) });
  }

  try {
    const redirect = await createPreference({
      orderId,
      items: lines.map((l) => ({ id: l.sku, title: l.title, description: l.description, quantity: l.qty, unit_price: l.unitPrice })),
      payer: { name, email },
      siteUrl,
      metadata,
    });
    return NextResponse.json({ redirect, orderId });
  } catch (err) {
    console.error("[checkout]", err);
    return NextResponse.json({ error: "No pudimos conectar con Mercado Pago. Probá de nuevo en un rato." }, { status: 502 });
  }
}
