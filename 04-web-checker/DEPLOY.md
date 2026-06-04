# Deploy a Vercel — Citeable

La app web vive en `04-web-checker/` (subcarpeta del repo). En Vercel hay que setear el **Root Directory** a `04-web-checker`.

---

## Opción A — GitHub + Vercel (recomendado)

### 1. Subir a GitHub (corré esto en `C:\Users\dcbor\dev\Citeable`)

```bash
git init
git add -A
git commit -m "Citeable: checker + histórico + reporte semanal + monetización"
# Creá un repo PRIVADO vacío en github.com (sin README), después:
git remote add origin https://github.com/TU_USUARIO/citeable.git
git branch -M main
git push -u origin main
```

> El `.gitignore` ya excluye `.env`, `.env.local`, `node_modules` y `.next`. Verificá igual que no aparezcan secretos en `git status` antes del push.

### 2. Importar en Vercel

1. vercel.com → **Add New → Project** → importá el repo de GitHub.
2. **Root Directory**: `04-web-checker` (importante, hacé clic en "Edit" y seleccionalo).
3. Framework: Next.js (lo detecta solo). No toques build settings.
4. **Antes de deployar**, cargá las variables de entorno (sección siguiente).
5. **Deploy.**

---

## Opción B — Vercel CLI (sin GitHub)

```bash
npm i -g vercel
cd C:\Users\dcbor\dev\Citeable\04-web-checker
vercel            # seguí el wizard; primer deploy de preview
vercel --prod     # deploy a producción
```
Las env vars las cargás con `vercel env add` o desde el dashboard.

---

## Variables de entorno a cargar en Vercel

(Los valores están en tu `04-web-checker/.env.local`. Copialos en Vercel → Project → Settings → Environment Variables.)

| Variable | Notas |
|---|---|
| `OPENAI_API_KEY` | |
| `OPENAI_MODEL` | `gpt-4o-mini` |
| `PERPLEXITY_API_KEY` | |
| `PERPLEXITY_MODEL` | `sonar` |
| `SUPABASE_URL` | |
| `SUPABASE_SERVICE_KEY` | secret — solo server |
| `NEXT_PUBLIC_SUPABASE_URL` | |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | publishable |
| `RESEND_API_KEY` | |
| `EMAIL_FROM` | |
| `CRON_SECRET` | mismo valor que en local |
| `APP_URL` | la URL de Vercel (ej. `https://citeable.vercel.app`) — setear después del 1er deploy |
| `LEMONSQUEEZY_WEBHOOK_SECRET` | cuando configures pagos |
| `LS_VARIANT_STARTER/PRO/AGENCY` | cuando configures pagos |
| `NEXT_PUBLIC_LS_CHECKOUT_STARTER/PRO/AGENCY` | cuando configures pagos |

---

## Después del primer deploy

1. **APP_URL**: copiá la URL que te da Vercel y seteala en `APP_URL` (la usan los emails del reporte). Redeploy.
2. **Cron semanal**: Vercel lee `vercel.json` solo → ya queda programado (lunes 9:00 UTC). No hay que hacer nada más.
3. **Supabase Auth**: en Supabase → Authentication → URL Configuration → agregá tu dominio de Vercel a "Site URL" y "Redirect URLs".
4. **LemonSqueezy** (cuando actives pagos): en LS → Settings → Webhooks → agregá `https://TU-DOMINIO/api/webhooks/lemonsqueezy` con los eventos de `subscription_*`, y pegá el signing secret en `LEMONSQUEEZY_WEBHOOK_SECRET`.

---

## Checklist rápido

- [ ] Repo en GitHub (o `vercel` CLI)
- [ ] Root Directory = `04-web-checker`
- [ ] Env vars cargadas
- [ ] Deploy OK, la URL abre el checker
- [ ] `APP_URL` seteada + redeploy
- [ ] Supabase: dominio agregado a redirect URLs
- [ ] (Luego) LemonSqueezy webhook + variantes
