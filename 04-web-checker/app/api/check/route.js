import { NextResponse } from "next/server";
import { runCheck } from "@/lib/checker";
import { getEnabledProviders } from "@/lib/providers";
import { saveLead } from "@/lib/leads";
import { getOrCreateProject, saveRun } from "@/lib/db";
import { getUser, getUserPlan } from "@/lib/auth";

export const runtime = "nodejs";
export const maxDuration = 60;

// Rate limit muy simple en memoria (best-effort; en prod usar Upstash/Redis).
const hits = new Map();
function rateLimited(key, max) {
  const now = Date.now();
  const windowMs = 60 * 60 * 1000; // 1 hora
  const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (arr.length >= max) return true;
  arr.push(now);
  hits.set(key, arr);
  return false;
}

export async function POST(req) {
  try {
    // Plan del usuario (logueado → su plan; anónimo → free).
    const user = await getUser();
    const plan = await getUserPlan(user);

    const key = user?.id || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anon";
    if (rateLimited(key, plan.checksPerWindow)) {
      return NextResponse.json({ error: `Llegaste al límite de tu plan (${plan.checksPerWindow}/hora). Subí de plan en /pricing.` }, { status: 429 });
    }

    const body = await req.json();
    const brand = (body.brand || "").trim();
    const category = (body.category || "").trim();
    if (!brand || !category) {
      return NextResponse.json({ error: "Faltan datos: marca y categoría son obligatorios." }, { status: 400 });
    }

    const competitors = (Array.isArray(body.competitors)
      ? body.competitors.map((c) => String(c).trim())
      : String(body.competitors || "").split(",").map((c) => c.trim())
    ).filter(Boolean).slice(0, plan.competitors);

    // Limitar modelos según el plan.
    const providers = getEnabledProviders().slice(0, plan.models);
    if (!providers.length) {
      return NextResponse.json({ error: "El servidor no tiene API keys de LLM configuradas." }, { status: 503 });
    }

    const cfg = {
      brand,
      aliases: Array.isArray(body.aliases) ? body.aliases : [],
      category,
      competitors,
      useCase: (body.useCase || "").trim(),
      promptCount: plan.promptCount, // según el plan
    };

    // Guardar el email como lead (no bloquea ni rompe el check si falla).
    let lead = { saved: false };
    if (body.email) {
      lead = await saveLead(body.email, { source: "checker", brand, category, attribution: body.attribution || {} });
    }

    const report = await runCheck(cfg, providers);

    // Persistir el run para el histórico (si Supabase está configurado; si no, no-op).
    let projectId = null;
    try {
      const project = await getOrCreateProject({ ...cfg, email: body.email || user?.email, user_id: user?.id });
      if (project) {
        projectId = project.id;
        await saveRun(projectId, report);
      }
    } catch (e) {
      console.error("[history] no se pudo guardar el run:", e.message || e);
    }

    return NextResponse.json({ ok: true, report, lead, projectId, plan: plan.id });
  } catch (err) {
    return NextResponse.json({ error: String(err.message || err) }, { status: 500 });
  }
}
