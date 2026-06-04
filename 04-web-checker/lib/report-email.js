// Genera el HTML del reporte semanal. Diseño claro y simple (compatible con clientes de email).

function deltaBadge(curr, prev) {
  if (prev == null) return `<span style="color:#888;font-size:13px;">— primer reporte</span>`;
  const d = curr - prev;
  if (d === 0) return `<span style="color:#888;font-size:13px;">sin cambios</span>`;
  const up = d > 0;
  const color = up ? "#0a9d63" : "#d23f3f";
  const arrow = up ? "▲" : "▼";
  return `<span style="color:${color};font-size:13px;font-weight:600;">${arrow} ${Math.abs(d)} pts vs. semana pasada</span>`;
}

function bar(pct, color) {
  return `<div style="background:#eef0f4;border-radius:6px;height:10px;width:100%;">
    <div style="background:${color};height:10px;border-radius:6px;width:${Math.max(2, pct)}%;"></div>
  </div>`;
}

/**
 * @param {object} project { brand, category }
 * @param {object} curr    summary del run de esta semana
 * @param {object|null} prev summary (o métricas) del run anterior
 * @param {string} appUrl  base URL para el link al dashboard
 */
export function renderWeeklyEmail(project, curr, prev, appUrl = "") {
  const topComp = curr.topCompetitors?.[0];
  const topSources = (curr.topSources || []).slice(0, 3).map((s) => s.domain).join(", ");
  const recs = (curr.recommendations || []).slice(0, 3);
  const historyLink = `${appUrl}/history?brand=${encodeURIComponent(project.brand)}&category=${encodeURIComponent(project.category)}`;

  const byModel = (curr.byProvider || [])
    .filter((p) => p.total > 0)
    .map(
      (p) => `<tr>
        <td style="padding:6px 0;font-size:14px;color:#333;width:140px;">${p.label}</td>
        <td style="padding:6px 0;">${bar(p.visibility, "#6c8cff")}</td>
        <td style="padding:6px 0 6px 10px;font-size:14px;color:#333;text-align:right;width:50px;">${p.visibility}%</td>
      </tr>`
    )
    .join("");

  return `<!doctype html>
<html><body style="margin:0;background:#f5f6f8;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
  <div style="max-width:560px;margin:0 auto;padding:28px 20px;">
    <div style="font-weight:800;font-size:20px;color:#111;margin-bottom:4px;">Citeable</div>
    <div style="color:#666;font-size:14px;margin-bottom:24px;">Reporte semanal · <b>${project.brand}</b></div>

    <div style="background:#fff;border:1px solid #e6e8ec;border-radius:14px;padding:22px;margin-bottom:16px;">
      <div style="font-size:13px;color:#888;text-transform:uppercase;letter-spacing:1px;">Visibilidad en IA</div>
      <div style="font-size:40px;font-weight:800;color:#111;line-height:1.1;margin:4px 0;">${curr.visibilityScore}%</div>
      ${deltaBadge(curr.visibilityScore, prev?.visibilityScore)}
      <div style="margin-top:16px;font-size:13px;color:#666;">Share of voice vs. competidores: <b style="color:#111;">${curr.shareOfVoice}%</b></div>
    </div>

    <div style="background:#fff;border:1px solid #e6e8ec;border-radius:14px;padding:22px;margin-bottom:16px;">
      <div style="font-size:13px;color:#888;text-transform:uppercase;letter-spacing:1px;margin-bottom:12px;">Por modelo</div>
      <table style="width:100%;border-collapse:collapse;">${byModel}</table>
    </div>

    ${
      topComp || topSources
        ? `<div style="background:#fff;border:1px solid #e6e8ec;border-radius:14px;padding:22px;margin-bottom:16px;font-size:14px;color:#333;line-height:1.6;">
            ${topComp ? `<div>🥇 Te gana: <b>${topComp.name}</b> (${topComp.count} menciones)</div>` : ""}
            ${topSources ? `<div>🔗 La IA cita: ${topSources}</div>` : ""}
          </div>`
        : ""
    }

    <div style="background:#fff;border:1px solid #e6e8ec;border-radius:14px;padding:22px;margin-bottom:20px;">
      <div style="font-size:13px;color:#888;text-transform:uppercase;letter-spacing:1px;margin-bottom:12px;">Qué hacer esta semana</div>
      ${recs.map((r) => `<div style="font-size:14px;color:#333;line-height:1.6;margin-bottom:8px;">• ${r}</div>`).join("")}
    </div>

    <a href="${historyLink}" style="display:inline-block;background:#6c8cff;color:#fff;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:10px;font-size:15px;">Ver el histórico completo</a>

    <div style="color:#aaa;font-size:12px;margin-top:28px;">Citeable · Generative Engine Optimization for founders</div>
  </div>
</body></html>`;
}
