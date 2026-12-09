import crypto from "node:crypto";

const API = "https://api.mercadopago.com";

export function mpConfigured() {
  return Boolean(process.env.MP_ACCESS_TOKEN);
}

async function mp(path: string, init?: RequestInit) {
  const res = await fetch(API + path, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Mercado Pago ${res.status}: ${JSON.stringify(data).slice(0, 300)}`);
  return data;
}

/** Crea una preferencia de Checkout Pro y devuelve la URL de pago. */
export async function createPreference(input: {
  orderId: string;
  items: { id: string; title: string; description: string; quantity: number; unit_price: number }[];
  payer: { name: string; email: string };
  siteUrl: string;
  metadata: Record<string, unknown>;
}) {
  const body = {
    items: input.items.map((i) => ({ ...i, currency_id: "ARS" })),
    payer: { name: input.payer.name, email: input.payer.email },
    external_reference: input.orderId,
    metadata: input.metadata,
    back_urls: {
      success: `${input.siteUrl}/pago/exito`,
      pending: `${input.siteUrl}/pago/pendiente`,
      failure: `${input.siteUrl}/pago/error`,
    },
    auto_return: "approved",
    notification_url: `${input.siteUrl}/api/webhooks/mercadopago`,
    statement_descriptor: "LINO JAZ",
  };
  const data = await mp("/checkout/preferences", { method: "POST", body: JSON.stringify(body) });
  const sandbox = process.env.MP_USE_SANDBOX === "true";
  return (sandbox ? data.sandbox_init_point : data.init_point) as string;
}

export async function getPayment(id: string) {
  return mp(`/v1/payments/${encodeURIComponent(id)}`);
}

/** Verifica la firma x-signature de las notificaciones (requiere MP_WEBHOOK_SECRET). */
export function verifySignature(headers: Headers, dataId: string) {
  const secret = process.env.MP_WEBHOOK_SECRET;
  if (!secret) return false;
  const sig = headers.get("x-signature") ?? "";
  const requestId = headers.get("x-request-id") ?? "";
  const parts = Object.fromEntries(sig.split(",").map((p) => p.trim().split("=", 2) as [string, string]));
  if (!parts.ts || !parts.v1) return false;
  const manifest = `id:${dataId.toLowerCase()};request-id:${requestId};ts:${parts.ts};`;
  const expected = crypto.createHmac("sha256", secret).update(manifest).digest("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(parts.v1));
  } catch {
    return false;
  }
}
