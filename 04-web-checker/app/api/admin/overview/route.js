import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { isAdmin } from "@/lib/admin";
import { listLeads, listSubscriptions, dbConfigured } from "@/lib/db";
import { PLANS } from "@/lib/plans";

export const runtime = "nodejs";

export async function GET() {
  const user = await getUser();
  if (!isAdmin(user)) {
    return NextResponse.json({ error: "No autorizado." }, { status: 403 });
  }
  if (!dbConfigured()) {
    return NextResponse.json({ error: "Supabase no configurado." }, { status: 503 });
  }

  const [leads, subscriptions] = await Promise.all([listLeads(300), listSubscriptions(300)]);

  // Origen legible para cada lead.
  const leadRows = leads.map((l) => {
    const a = l.meta?.attribution || {};
    const source = a.utm_source || a.referring_domain || (a.referrer ? "referral" : "directo");
    return {
      email: l.email,
      source,
      utm_campaign: a.utm_campaign || null,
      landing: a.landing_path || null,
      created_at: l.created_at,
    };
  });

  const activeSubs = subscriptions.filter((s) => s.status === "active");
  const mrr = activeSubs.reduce((sum, s) => sum + (PLANS[s.plan]?.price || 0), 0);

  return NextResponse.json({
    counts: {
      leads: leads.length,
      paying: activeSubs.length,
      mrr,
    },
    leads: leadRows,
    subscriptions: subscriptions.map((s) => ({
      email: s.email,
      plan: s.plan,
      status: s.status,
      created_at: s.created_at,
    })),
  });
}
