import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { upsertSubscription } from "@/lib/db";

export const runtime = "nodejs";

// Mapea variant_id de LemonSqueezy → plan interno.
function planFromVariant(variantId) {
  const map = {
    [process.env.LS_VARIANT_STARTER]: "starter",
    [process.env.LS_VARIANT_PRO]: "pro",
    [process.env.LS_VARIANT_AGENCY]: "agency",
  };
  return map[String(variantId)] || "starter";
}

// Verifica la firma HMAC-SHA256 que manda LemonSqueezy en X-Signature.
function verify(rawBody, signature) {
  const secret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET;
  if (!secret) return false;
  const hmac = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(hmac), Buffer.from(signature || ""));
  } catch {
    return false;
  }
}

export async function POST(req) {
  const raw = await req.text();
  const signature = req.headers.get("x-signature");

  if (!verify(raw, signature)) {
    return NextResponse.json({ error: "Firma inválida." }, { status: 401 });
  }

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const event = payload?.meta?.event_name;
  const custom = payload?.meta?.custom_data || {};
  const attr = payload?.data?.attributes || {};

  // Solo nos interesan eventos de suscripción.
  if (!event || !event.startsWith("subscription_")) {
    return NextResponse.json({ ok: true, ignored: event });
  }

  const activeStatuses = ["active", "on_trial", "paused"];
  const status = activeStatuses.includes(attr.status) ? "active" : (attr.status || "inactive");

  // El plan viene del custom data del checkout; fallback al variant_id si no está.
  const resolvedPlan = custom.plan || planFromVariant(attr.variant_id);

  try {
    await upsertSubscription({
      user_id: custom.user_id || null,
      email: attr.user_email || custom.email || null,
      plan: status === "active" ? resolvedPlan : "free",
      status,
      ls_subscription_id: String(payload?.data?.id || ""),
      ls_customer_id: String(attr.customer_id || ""),
      customer_portal: attr.urls?.customer_portal || null,
      current_period_end: attr.renews_at || attr.ends_at || null,
    });
  } catch (err) {
    return NextResponse.json({ error: String(err.message || err) }, { status: 500 });
  }

  return NextResponse.json({ ok: true, event });
}
