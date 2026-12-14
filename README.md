# Lino Jaz — tienda online propia

Tienda de Lino Jaz con HABIT. (aromas) adentro. Next.js + Checkout Pro de Mercado Pago.

## Qué hay
- `/` home de Lino Jaz y categorías (productos a cargar).
- `/habit` home de HABIT, `/habit/test` test de aromas (sugiere 3 de 6), `/habit/envase`, `/habit/refill`.
- `/carrito`, `/checkout` y `/pago/[exito|pendiente|error]`.
- `src/app/api/checkout`: valida el carrito contra `src/lib/catalog.ts` (precios del servidor) y crea la preferencia de Mercado Pago.
- `src/app/api/webhooks/mercadopago`: recibe la notificación de pago, verifica la firma y consulta el pago.

Sin `MP_ACCESS_TOKEN` funciona en **modo demo**: no cobra.

## Correrlo
```
cp .env.example .env.local
npm install
npm run dev
```

## Pendiente
- Base de datos de pedidos y panel para cargar productos y stock.
- Precio del muestrario, aromas finales, costo de envío.
- Mail de confirmación. Avisos por WhatsApp vía Lime en cada estado (preparación, envío, en puerta, encuesta) y aviso de recompra: ver `src/lib/notify.ts`.
- El envío del refill se cobra aparte.
- Facturación electrónica (ARCA), políticas y formulario de arrepentimiento.
