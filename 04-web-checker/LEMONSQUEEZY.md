# Configurar pagos con LemonSqueezy

El código ya está listo (pricing, webhook, gating). Solo falta crear los productos en LemonSqueezy y pegar 7 variables en Vercel. **Hacé todo en Test Mode primero.**

---

## 1. Cuenta y store

1. Creá cuenta en lemonsqueezy.com.
2. Creá un **Store** (te pide nombre, etc.). Activá el **Test Mode** (toggle arriba a la derecha) para probar sin cobrar de verdad.

## 2. Crear los 3 productos (suscripciones mensuales)

Por cada plan: **Products → New Product → Subscription**, recurrencia **Monthly**:

| Producto | Precio |
|---|---|
| Citeable Starter | $19 |
| Citeable Pro | $49 |
| Citeable Agency | $149 |

## 3. Sacar Variant ID y Checkout URL de cada uno

Por cada producto:

- **Variant ID**: abrí el producto → la variante → en la URL o en "Share" vas a ver el ID numérico (ej. `123456`). También en Settings de la variante.
- **Checkout URL**: botón **Share / Buy link** → copiá la URL (algo como `https://TUSTORE.lemonsqueezy.com/buy/UUID`).

## 4. Webhook

1. **Settings → Webhooks → Add endpoint**.
2. URL: `https://citeable-five.vercel.app/api/webhooks/lemonsqueezy`
3. **Signing secret**: poné uno (texto random) y guardalo → va a `LEMONSQUEEZY_WEBHOOK_SECRET`.
4. Eventos a marcar: `subscription_created`, `subscription_updated`, `subscription_cancelled`, `subscription_expired`, `subscription_paused`, `subscription_resumed`.

## 5. Variables en Vercel

Vercel → Project → Settings → Environment Variables (después **Redeploy**):

```
LEMONSQUEEZY_WEBHOOK_SECRET = (el signing secret del paso 4)
LS_VARIANT_STARTER          = (variant id de Starter)
LS_VARIANT_PRO              = (variant id de Pro)
LS_VARIANT_AGENCY           = (variant id de Agency)
NEXT_PUBLIC_LS_CHECKOUT_STARTER = (checkout URL de Starter)
NEXT_PUBLIC_LS_CHECKOUT_PRO     = (checkout URL de Pro)
NEXT_PUBLIC_LS_CHECKOUT_AGENCY  = (checkout URL de Agency)
```

## 6. Probar el flujo (en Test Mode)

1. Entrá a `https://citeable-five.vercel.app/login` y creá una cuenta.
2. Andá a `/pricing` → elegí un plan → te manda al checkout de LemonSqueezy.
3. Pagá con la **tarjeta de prueba** de LS (`4242 4242 4242 4242`, fecha futura, cualquier CVC).
4. LemonSqueezy dispara el webhook → se crea/actualiza la fila en la tabla `subscriptions` (verificá en Supabase → Table Editor → subscriptions).
5. Al volver a la app, tu usuario ya tiene el plan activo → más prompts, más modelos, sin el límite del free.

## 7. Pasar a producción

Cuando todo funcione en test: desactivá Test Mode, **activá el store** (LemonSqueezy pide datos fiscales/identidad porque ellos son el Merchant of Record), y repetí variant IDs / checkout URLs / webhook con los valores de **modo live** (son distintos a los de test).

---

### Cómo se vincula el pago al usuario
La página `/pricing` agrega `checkout[custom][user_id]` a la URL de checkout. LemonSqueezy lo devuelve en el webhook (`meta.custom_data.user_id`), y ahí `lib/db.js → upsertSubscription` graba el plan contra ese usuario. Por eso hay que estar logueado para suscribirse.
