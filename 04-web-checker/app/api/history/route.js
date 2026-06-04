import { NextResponse } from "next/server";
import { findProject, listRuns, dbConfigured } from "@/lib/db";

export const runtime = "nodejs";

// GET /api/history?brand=Linear&category=project%20management
// Devuelve los runs (evolución) de una marca+categoría.
export async function GET(req) {
  try {
    if (!dbConfigured()) {
      return NextResponse.json({ error: "El histórico requiere Supabase configurado (SUPABASE_URL + SUPABASE_SERVICE_KEY)." }, { status: 503 });
    }
    const { searchParams } = new URL(req.url);
    const brand = searchParams.get("brand") || "";
    const category = searchParams.get("category") || "";
    if (!brand || !category) {
      return NextResponse.json({ error: "Pasá brand y category." }, { status: 400 });
    }

    const project = await findProject(brand, category);
    if (!project) return NextResponse.json({ ok: true, project: null, runs: [] });

    const runs = await listRuns(project.id, 90);
    // Orden cronológico ascendente para graficar.
    runs.reverse();
    return NextResponse.json({
      ok: true,
      project: { id: project.id, brand: project.brand, category: project.category },
      runs: runs.map((r) => ({
        date: r.created_at,
        visibility: r.visibility_score,
        shareOfVoice: r.share_of_voice,
        mentions: r.mentions,
        total: r.total_checks,
      })),
    });
  } catch (err) {
    return NextResponse.json({ error: String(err.message || err) }, { status: 500 });
  }
}
