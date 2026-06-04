# Citeable Web — AI Visibility Checker (Next.js)

Versión web del checker: una página donde el usuario mete su marca/categoría/competidores y ve el score de visibilidad en IA. El motor corre server-side en una API route (las API keys nunca tocan el cliente).

**Build verificado** con Next.js 14.2.35 (`next build` compila limpio).

## Correr en local

```bash
cd 04-web-checker
cp .env.local.example .env.local   # pegá tu(s) API key(s)
npm install
npm run dev                        # http://localhost:3000
```

Para producción: `npm run build && npm start` (o deploy directo a Vercel).

## Estructura

```
04-web-checker/
├── app/
│   ├── page.js              # UI: formulario + render del reporte (client component)
│   ├── layout.js
│   ├── globals.css
│   └── api/check/route.js   # API: corre el motor server-side + rate limit
├── lib/
│   ├── checker.js           # motor (mismo que el lead-magnet, server-side)
│   ├── providers.js         # OpenAI / Perplexity / Gemini / Claude
│   └── prompts.js
├── package.json             # Next 14.2.35
├── tailwind.config.js
└── .env.local.example
```

## Qué tiene el MVP

- Formulario: marca, categoría, competidores, caso de uso, email.
- Tier gratis: 5 prompts por check, rate limit de 5 checks/hora por IP (en memoria).
- Reporte visual: ring de visibilidad, share of voice, desglose por modelo, competidores, fuentes y recomendaciones.
- **Histórico** (`/history`): evolución de la visibilidad en el tiempo, con gráfico de líneas.

## Histórico (base de datos)

Cada check se guarda como un `run` asociado a un `project` (marca+categoría) en Supabase. Requiere configurar `SUPABASE_URL` + `SUPABASE_SERVICE_KEY` y correr `supabase-setup.sql` (crea las tablas `projects` y `runs`, además de `leads`). Si Supabase NO está configurado, el guardado es un no-op silencioso: la app sigue andando, simplemente no acumula histórico.

- `lib/db.js` — helpers REST (getOrCreateProject, saveRun, listRuns, findProject).
- `GET /api/history?brand=&category=` — devuelve los runs para graficar.
- `/history` — página con el gráfico de evolución (visibilidad + share of voice).

## Reporte semanal por email

`GET /api/cron/weekly` (protegido con `CRON_SECRET`): para cada `project` que tenga email, re-corre el chequeo, guarda el run, calcula el delta vs. la semana pasada y manda un email con el resumen.

- Email vía **Resend** (`lib/email.js`) — seteá `RESEND_API_KEY` y `EMAIL_FROM`. Sin key, es no-op (loguea).
- Template en `lib/report-email.js`.
- Lo dispara **Vercel Cron** (ver `vercel.json`, lunes 9:00 UTC). Vercel manda el header `Authorization: Bearer $CRON_SECRET` solo si la env var está seteada.

Para que un project reciba reporte, tiene que haberse creado con email → corré un check ingresando tu email en el formulario.

Probarlo manualmente (local):

```bash
curl -H "Authorization: Bearer TU_CRON_SECRET" http://localhost:3000/api/cron/weekly
```

## Captura de emails (leads)

Ya cableada. El email del formulario se guarda vía `lib/leads.js`, que elige el destino según las env vars:

1. **Supabase** (recomendado) — seteá `SUPABASE_URL` + `SUPABASE_SERVICE_KEY`. Antes corré `supabase-setup.sql` en el SQL Editor para crear la tabla `leads`.
2. **Webhook** — seteá `LEADS_WEBHOOK_URL` (Formspree, Zapier, Make). Sin DB.
3. **Fallback local** — si no hay nada configurado, escribe a `leads.jsonl` (solo sirve en local; en Vercel no persiste).

Endpoints: `POST /api/check` (guarda el email al correr un check) y `POST /api/subscribe` (captura suelta, ej. landing).

## Monetización (auth + planes + pagos)

- **Auth**: Supabase Auth (`/login`, email+password). Clientes en `lib/supabase/`, sesión refrescada por `middleware.js`. Requiere `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- **Planes y límites**: `lib/plans.js` (free / starter / pro / agency). El gating se aplica en `/api/check` (prompts, modelos, rate limit y competidores según el plan del usuario).
- **Pricing**: `/pricing` muestra los planes con botones de checkout de LemonSqueezy (URLs por env `NEXT_PUBLIC_LS_CHECKOUT_*`).
- **Pagos**: webhook `/api/webhooks/lemonsqueezy` verifica la firma HMAC y hace upsert en `subscriptions`. Necesita `LEMONSQUEEZY_WEBHOOK_SECRET` y `LS_VARIANT_*`.

Para activar pagos: crear cuenta en LemonSqueezy → store + productos (Starter/Pro/Agency) → copiar variant IDs y checkout URLs → setear envs → apuntar un webhook a `/api/webhooks/lemonsqueezy` (requiere la app deployada con URL pública).

## TODO (próximos pasos)

- Deploy a Vercel (activa cron + webhook con URL pública).
- **Histórico + reporte semanal** por email.
- **Rate limit real** (Upstash/Redis) en vez de in-memory.
- Recomendaciones potenciadas con LLM.
- Deploy a Vercel + dominio.
