# Plan Maestro — GEO SaaS para founders

**De 0 a monetización · Bootstrapped desde Argentina · Junio 2026**

> Nombre de trabajo: **Citeable** (provisional — validar dominio en Fase 0).
> Una línea: *"Mirá si ChatGPT, Perplexity y Google AI recomiendan tu producto — y mejorá para que lo hagan."*

---

## 1. La tesis en una frase

El tráfico de búsqueda tradicional cae ~25% hacia 2026 y la IA se lo come. Las empresas necesitan saber si aparecen en las respuestas de IA y cómo mejorar. Las herramientas que ya existen (Profound, Otterly) apuntan al enterprise y son caras. **Nosotros atacamos el hueco de abajo: una herramienta accesible, self-serve y enfocada en founders de SaaS.**

## 2. El problema concreto

Un founder de SaaS hoy no tiene idea de:

- Si su producto aparece cuando alguien le pregunta a ChatGPT "¿cuál es la mejor herramienta para X?".
- Qué competidores sí aparecen y por qué.
- Qué fuentes está citando la IA (y cómo meterse en ellas).
- Si una acción (un post, un artículo, una mención en Reddit) movió la aguja.

Es un pain nuevo, agudo y que crece cada mes. Y no hay una opción barata y simple para el segmento indie/SMB.

## 3. Cliente ideal (ICP) — Fase 1

- **Quién:** founders y marketers de micro-SaaS / startups (1–20 personas), que venden global en USD.
- **Dónde viven:** Twitter/X, LinkedIn, Indie Hackers, r/SaaS, comunidades de founders.
- **Por qué nos compran:** ya entienden el problema, mueven rápido, pagan con tarjeta sin proceso de compras, y son alcanzables sin gastar en ads.
- **Por qué empezamos acá:** Dani ES el cliente → dogfooding y feedback inmediato.

## 4. Propuesta de valor

> "Poné tu marca y tus competidores. Te decimos, semana a semana, en qué prompts te menciona la IA, dónde no, quién te gana y qué hacer para subir. Sin contratos enterprise ni precios de agencia."

Diferenciadores vs. los grandes: **precio accesible, onboarding en 5 minutos, recomendaciones accionables (no solo métricas), y foco vertical en founders.**

## 5. MVP — qué construimos primero

El núcleo más chico que entrega valor real:

1. **Setup:** el usuario carga su marca, competidores y un set de prompts relevantes (le sugerimos prompts auto-generados a partir de su categoría).
2. **Motor de chequeo:** un job que manda esos prompts a las APIs de los modelos (OpenAI, Perplexity, Gemini, Claude) y guarda las respuestas.
3. **Parser de menciones:** detecta si aparece la marca / competidores, en qué posición, con qué sentimiento, y qué fuentes cita la respuesta.
4. **Dashboard:** "Share of voice" por modelo y por prompt, evolución en el tiempo, ranking vs. competidores.
5. **Recomendaciones:** lista accionable ("apareciste en 2/10 prompts; tus competidores son citados desde estas 3 fuentes; acá tenés qué crear/dónde aparecer").
6. **Reporte semanal por email:** retención + hábito. Esto es clave.

**Lo que NO va en el MVP:** white-label, multi-usuario/equipos, API pública, integraciones, auto-publicación de contenido. Todo eso es Fase 2+.

## 6. Stack técnico (a definir juntos, propuesta de arranque)

- **Frontend:** Next.js + Tailwind + shadcn/ui. Deploy en Vercel.
- **Backend/API:** Next.js API routes o un servicio aparte (Node/TS).
- **DB:** Postgres (Supabase o Neon — free tier generoso).
- **Auth:** Supabase Auth o Clerk.
- **Jobs/cron:** cron de Vercel o un worker (los chequeos corren async, no en request).
- **LLM APIs:** OpenAI, Perplexity, Google Gemini, Anthropic. El costo por chequeo es el rubro a vigilar — cachear y batch.
- **Pagos:** Stripe (o LemonSqueezy como Merchant of Record, que simplifica impuestos y cobro internacional desde Argentina — recomendado para arrancar).
- **Analítica producto:** PostHog (free tier).

> Costo de infra objetivo: < $100/mes hasta tener clientes. El gasto variable real son los tokens de los LLMs — lo controlamos con límites por plan.

## 7. Monetización

Modelo: **suscripción mensual SaaS, self-serve, en USD.** Free trial de 7–14 días sin tarjeta (o con tarjeta para filtrar) → conversión a pago.

Pricing inicial propuesto (a iterar con datos):

| Plan | Precio/mes | Para quién | Límites |
|------|-----------|------------|---------|
| Starter | $19 | founder solo, 1 marca | ~25 prompts, chequeo semanal, 2 modelos |
| Pro | $49 | startup en crecimiento | ~100 prompts, chequeo diario, todos los modelos, competidores |
| Agency/Team | $149 | varias marcas | multi-marca, reportes white-label (Fase 2) |

Ancla psicológica: los grandes cobran $200–$500+/mes. Nosotros entramos a 1/10 de eso. Objetivo realista: **primeros $1K MRR en 90 días post-lanzamiento; $10K MRR en 12–18 meses.**

## 8. Go-to-market (sin presupuesto de ads al inicio)

**Motor principal: build in public.**

- Dani documenta la construcción en Twitter/X y LinkedIn (de cero, en vivo). Esto atrae a exactamente nuestro ICP.
- **Lead magnet gratis:** un "AI Visibility Checker" — metés tu dominio, corremos 5 prompts gratis y te mostramos un score. Captura email + es viralizable + demuestra el valor en 30 segundos. Es la puerta de entrada al funnel.
- **Distribución manual fase 1:** posteos donde vive el ICP (Indie Hackers, r/SaaS, comunidades), respuestas útiles, DMs a founders que se quejan del tema.
- **SEO/GEO desde el día uno:** dogfooding — optimizamos nuestro propio sitio para aparecer en respuestas de IA sobre "GEO tools" y lo usamos como prueba viva.
- **Lanzamientos:** Product Hunt + Hacker News cuando el producto esté pulido.
- **Ads pagos:** recién cuando tengamos un funnel que convierta orgánicamente y un LTV claro. Ahí el presupuesto de $100–500/mes va a retargeting / búsqueda de marca.

## 9. Roadmap por fases (primeros 90 días)

**Fase 0 — Validación y setup (Semana 1–2)**
- Validar el dominio/nombre, comprar dominio, landing de "coming soon" con captura de email.
- 10–15 conversaciones con founders del ICP: confirmar pain, prompts que les importan, cuánto pagarían.
- Construir el **lead magnet gratis** (checker de 5 prompts) — esto valida demanda real antes de construir todo.

**Fase 1 — MVP (Semana 3–7)**
- Auth + onboarding + motor de chequeo + parser + dashboard básico + reporte semanal.
- Stripe/LemonSqueezy con los 2 primeros planes.
- 5–10 usuarios beta gratis (de las conversaciones de Fase 0) dando feedback.

**Fase 2 — Lanzamiento y primeros pagos (Semana 8–12)**
- Pulir según feedback beta, activar paywall.
- Lanzamiento en Product Hunt + Indie Hackers + Twitter.
- Objetivo: primeros clientes pagos y $1K MRR.

**Fase 3 — Crecimiento (Mes 4+)**
- Features de retención (alertas, más modelos, competidores avanzados).
- Plan Agency/white-label para subir ticket.
- Activar adquisición pagada si los números cierran.

## 10. Métricas que miramos

- **Norte:** MRR.
- **Activación:** % de signups que completan setup y reciben su primer reporte.
- **Retención:** % que sigue activo al mes 1, 2, 3 (lo más importante en SaaS temprano).
- **Conversión:** trial → pago.
- **Costo variable:** $ de tokens LLM por cuenta (margen sano > 80%).
- **Funnel del lead magnet:** visitas → checks gratis → emails → trials → pagos.

## 11. Riesgos y cómo los mitigamos

- **Los grandes bajan de precio y nos comen.** → Foco vertical (founders), comunidad y velocidad. No competimos en features enterprise.
- **Costo de tokens se dispara.** → Límites por plan, cache, batch, chequeos menos frecuentes en planes baratos.
- **Las APIs de LLM cambian o restringen acceso.** → Multi-proveedor desde el diseño; no depender de uno solo.
- **El nicho es demasiado chico.** → Empezamos en founders pero el mismo producto se expande a agencias, e-commerce y locales (mismos rieles, otro copy).
- **No conseguimos tracción orgánica.** → El lead magnet gratis es el test barato: si no captura emails, pivoteamos el ángulo antes de gastar meses construyendo.

## 12. Próximos pasos inmediatos

1. Validar y comprar el dominio/nombre.
2. Montar la landing "coming soon" + captura de email.
3. Construir el **lead magnet gratis** (checker de 5 prompts) — primer entregable de código que hacemos juntos.
4. Arrancar las 10–15 conversaciones de validación con founders.

---

*Documento vivo — lo vamos actualizando a medida que validamos con datos reales.*
