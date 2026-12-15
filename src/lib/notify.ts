// Estados del pedido. Cada cambio de estado puede disparar un aviso por WhatsApp desde Lime.
// Estados que disparan WhatsApp (plan v2): recibido/pagado, en preparación, despachado o "hoy sale".
export const ORDER_STATUSES = [
  "recibido", // creado, esperando a Mercado Pago
  "pagado", // Mercado Pago aprobó el pago
  "en_preparacion",
  "despachado", // Correo Argentino / Andreani, con número de seguimiento
  "hoy_sale", // Córdoba capital, con franja horaria
  "cancelado",
  "carrito_abandonado", // dejó el checkout sin pagar: Lime espera 1 h y le escribe con el link del carrito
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
  tracking?: string;
  timeSlot?: string; // franja horaria para Córdoba capital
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
