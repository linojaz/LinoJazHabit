// Estados del pedido. Cada cambio de estado puede disparar un aviso por WhatsApp desde Lime.
export const ORDER_STATUSES = [
  "pendiente_pago", // creado, esperando a Mercado Pago
  "pagado", // Mercado Pago aprobó el pago
  "en_preparacion",
  "enviado",
  "en_puerta", // el correo avisa que está por llegar
  "entregado",
  "encuesta", // pedir opinión después de la entrega
  "cancelado",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/**
 * Avisa a Lime (CRM) que un pedido cambió de estado, para que mande el WhatsApp que corresponda.
 * Requiere LIME_WEBHOOK_URL. Sin ella no hace nada.
 * TODO: confirmar con Carolina el formato que acepta Lime y el permiso de WhatsApp de la clienta.
 */
export async function notifyLime(event: {
  orderId: string;
  status: OrderStatus;
  phone: string;
  whatsappOptIn: boolean;
  payload?: Record<string, unknown>;
}) {
  const url = process.env.LIME_WEBHOOK_URL;
  if (!url || !event.whatsappOptIn) return { sent: false };
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(process.env.LIME_WEBHOOK_TOKEN ? { Authorization: `Bearer ${process.env.LIME_WEBHOOK_TOKEN}` } : {}) },
    body: JSON.stringify({ ...event, at: new Date().toISOString() }),
  });
  return { sent: res.ok };
}
