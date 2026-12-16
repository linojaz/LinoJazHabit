import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { buildOrder, describe, type OrderItemInput } from "@/lib/order";
import { createPreference, mpConfigured } from "@/lib/mercadopago";
import { formatPrice, SHIPPING_METHODS } from "@/lib/store";
import { packageFor, quoteShipping } from "@/lib/shipping";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  let body: { items?: OrderItemInput[]; buyer?: Record<string, unknown>; payment?: string; coupon?: string; note?: string; gift?: Record<string, unknown> };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  }

  const payment = body.payment === "transferencia" ? "transferencia" : "mercadopago";
  const { totals, mpItems, errors } = buildOrder(body.items ?? [], { payment, coupon: String(body.coupon ?? "").slice(0, 40) });
  if (errors.length) return NextResponse.json({ error: errors[0] }, { status: 400 });

  const b = body.buyer ?? {};
  const name = String(b.name ?? "").trim().slice(0, 120);
  const email = String(b.email ?? "").trim().slice(0, 200);
  const phone = String(b.phone ?? "").trim().slice(0, 40);
  if (!name || !EMAIL.test(email) || !phone) {
    return NextResponse.json({ error: "Revisá tu nombre, email y celular." }, { status: 400 });
  }
  const shipping = SHIPPING_METHODS.find((m) => m.id === b.shipping)?.id ?? "correo-domicilio";

  // El envío se recalcula acá (peso del paquete + código postal), nunca se toma el precio del navegador.
  const zip = String(b.zip ?? "").replace(/\D/g, "").slice(0, 4);
  const quote = quoteShipping(zip, packageFor(body.items ?? [])).find((q) => q.id === shipping);
  if (!quote) return NextResponse.json({ error: "Revisá el código postal y la forma de envío." }, { status: 400 });
  const shippingCost = totals.freeShipping || quote.price === null ? 0 : quote.price;
  if (shippingCost > 0) {
    mpItems.push({ id: "envio", title: `Envío ${quote.group} · ${quote.label}`, description: `CP ${zip}`, quantity: 1, unit_price: shippingCost });
  }
  const total = totals.total + shippingCost;

  const orderId = "LJ-" + Date.now().toString(36).toUpperCase() + "-" + crypto.randomBytes(2).toString("hex").toUpperCase();
  const siteUrl = process.env.SITE_URL ?? new URL(req.url).origin;

  // TODO: guardar el pedido en la base de datos (estado "pendiente") antes de redirigir.
  const metadata = {
    order_id: orderId,
    shipping,
    zip,
    shipping_cost: shippingCost,
    address: String(b.address ?? "").slice(0, 200),
    phone,
    whatsapp_opt_in: b.whatsappOptIn === true,
    gift_note: String(body.note ?? "").slice(0, 300),
    gift_to: String(body.gift?.to ?? "").slice(0, 120),
    gift_phone: String(body.gift?.phone ?? "").slice(0, 40),
    gift_date: String(body.gift?.date ?? "").slice(0, 10),
    gift_hide_prices: body.gift?.hidePrices === true,
    lines: (describe(totals) + (shippingCost ? ` + envío ${formatPrice(shippingCost)}` : "")).slice(0, 900),
  };

  if (payment === "transferencia") {
    // TODO: mostrar CBU/alias reales y mandar el mail con los datos de la transferencia.
    return NextResponse.json({ redirect: `/pago/pendiente?transferencia=1&external_reference=${orderId}`, orderId, total });
  }
  if (!mpConfigured()) {
    // Modo demo: sin credenciales de Mercado Pago no se cobra nada.
    return NextResponse.json({ redirect: `/pago/exito?demo=1&external_reference=${orderId}`, orderId, total });
  }

  try {
    const redirect = await createPreference({ orderId, items: mpItems, payer: { name, email }, siteUrl, metadata });
    return NextResponse.json({ redirect, orderId });
  } catch (err) {
    console.error("[checkout]", err);
    return NextResponse.json({ error: "No pudimos conectar con Mercado Pago. Probá de nuevo en un rato." }, { status: 502 });
  }
}
