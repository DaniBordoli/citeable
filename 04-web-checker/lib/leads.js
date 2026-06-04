// Guarda un lead (email) en el sink que esté configurado por env vars.
// Orden de preferencia:
//   1) Supabase   -> SUPABASE_URL + SUPABASE_SERVICE_KEY  (recomendado para prod)
//   2) Webhook    -> LEADS_WEBHOOK_URL  (Formspree, Zapier, Make, etc. — sin DB)
//   3) Archivo    -> fallback local (leads.jsonl) — solo sirve en local/dev, NO en Vercel.
//
// Nunca tira error hacia afuera: si falla el guardado, lo loguea pero no rompe el check.

import { appendFile } from "node:fs/promises";
import { join } from "node:path";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email) {
  return typeof email === "string" && EMAIL_RE.test(email.trim());
}

export async function saveLead(email, meta = {}) {
  if (!isValidEmail(email)) return { saved: false, reason: "invalid-email" };
  const clean = email.trim().toLowerCase();
  const record = { email: clean, source: meta.source || "checker", meta, created_at: new Date().toISOString() };

  try {
    if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_KEY) {
      return await toSupabase(record);
    }
    if (process.env.LEADS_WEBHOOK_URL) {
      return await toWebhook(record);
    }
    return await toFile(record);
  } catch (err) {
    console.error("[leads] no se pudo guardar:", err.message || err);
    return { saved: false, reason: "error", error: String(err.message || err) };
  }
}

async function toSupabase(record) {
  const url = `${process.env.SUPABASE_URL.replace(/\/$/, "")}/rest/v1/leads`;
  const key = process.env.SUPABASE_SERVICE_KEY;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: key,
      Authorization: `Bearer ${key}`,
      Prefer: "resolution=merge-duplicates,return=minimal", // upsert por email (requiere unique en la tabla)
    },
    body: JSON.stringify({ email: record.email, source: record.source, meta: record.meta }),
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${(await res.text()).slice(0, 160)}`);
  return { saved: true, sink: "supabase" };
}

async function toWebhook(record) {
  const res = await fetch(process.env.LEADS_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(record),
  });
  if (!res.ok) throw new Error(`Webhook ${res.status}`);
  return { saved: true, sink: "webhook" };
}

async function toFile(record) {
  const path = join(process.cwd(), "leads.jsonl");
  await appendFile(path, JSON.stringify(record) + "\n", "utf8");
  return { saved: true, sink: "file", note: "Guardado local (no persiste en serverless)." };
}
