import { NextResponse } from "next/server";
import { runCheck } from "@/lib/checker";
import { getEnabledProviders } from "@/lib/providers";
import { listProjectsWithEmail, projectToCfg, saveRun, listRuns, dbConfigured } from "@/lib/db";
import { renderWeeklyEmail } from "@/lib/report-email";
import { sendEmail } from "@/lib/email";

export const runtime = "nodejs";
export const maxDuration = 300; // este job puede tardar (varios projects)

// Disparado por Vercel Cron (o manualmente). Protegido con CRON_SECRET.
// GET /api/cron/weekly   con header  Authorization: Bearer <CRON_SECRET>
export async function GET(req) {
  // Auth: Vercel Cron manda este header automáticamente si CRON_SECRET está seteado.
  const auth = req.headers.get("authorization");
  if (!process.env.CRON_SECRET || auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  if (!dbConfigured()) {
    return NextResponse.json({ error: "Supabase no configurado." }, { status: 503 });
  }

  const providers = getEnabledProviders();
  if (!providers.length) {
    return NextResponse.json({ error: "Sin API keys de LLM." }, { status: 503 });
  }

  const projects = await listProjectsWithEmail();
  const results = [];

  for (const project of projects) {
    try {
      // Run anterior (para el delta) — el más reciente antes de este.
      const prevRuns = await listRuns(project.id, 1);
      const prev = prevRuns[0]
        ? { visibilityScore: prevRuns[0].visibility_score, shareOfVoice: prevRuns[0].share_of_voice }
        : null;

      // Nuevo chequeo de esta semana.
      const report = await runCheck(projectToCfg(project), providers);
      await saveRun(project.id, report);

      // Email.
      const appUrl = process.env.APP_URL || new URL(req.url).origin;
      const html = renderWeeklyEmail(project, report, prev, appUrl);
      const sent = await sendEmail({
        to: project.email,
        subject: `Tu visibilidad en IA esta semana: ${report.visibilityScore}% · ${project.brand}`,
        html,
      });

      results.push({ project: project.brand, email: project.email, visibility: report.visibilityScore, ...sent });
    } catch (e) {
      results.push({ project: project.brand, error: String(e.message || e) });
    }
  }

  return NextResponse.json({ ok: true, count: results.length, results });
}
