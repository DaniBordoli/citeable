import { generatePrompts } from "./prompts.js";

/**
 * Busca la primera aparición (índice) de cualquiera de los nombres dados en el texto.
 * Devuelve -1 si no aparece. Usa límites de palabra para evitar falsos positivos.
 */
function firstIndexOf(text, names) {
  const lower = text.toLowerCase();
  let best = -1;
  for (const name of names) {
    const n = name.trim().toLowerCase();
    if (!n) continue;
    // Escape de regex + límite de palabra flexible (sirve para nombres multi-palabra).
    const esc = n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`(^|[^a-z0-9])${esc}([^a-z0-9]|$)`, "i");
    const m = re.exec(lower);
    if (m) {
      const idx = m.index;
      if (best === -1 || idx < best) best = idx;
    }
  }
  return best;
}

/**
 * Analiza una respuesta de un modelo para una marca + competidores.
 * @returns {{ mentioned: boolean, position: number|null, brandIndex: number,
 *             competitorsFound: {name:string, index:number}[], rankedList: string[] }}
 */
export function analyzeResponse(text, brandNames, competitors) {
  const brandIndex = firstIndexOf(text, brandNames);
  const mentioned = brandIndex !== -1;

  const competitorsFound = competitors
    .map((c) => ({ name: c, index: firstIndexOf(text, [c]) }))
    .filter((c) => c.index !== -1);

  // Ranking por orden de aparición: quién se nombra primero "gana" mindshare.
  const entrants = [];
  if (mentioned) entrants.push({ name: "__BRAND__", index: brandIndex });
  for (const c of competitorsFound) entrants.push({ name: c.name, index: c.index });
  entrants.sort((a, b) => a.index - b.index);

  const rankedList = entrants.map((e) => (e.name === "__BRAND__" ? "(tu marca)" : e.name));
  const position = mentioned
    ? entrants.findIndex((e) => e.name === "__BRAND__") + 1
    : null;

  return { mentioned, position, brandIndex, competitorsFound, rankedList };
}

/**
 * Corre el chequeo completo: cada prompt contra cada provider habilitado.
 * @param {object} cfg
 * @param {Array} providers
 * @param {(msg:string)=>void} [log]
 */
export async function runCheck(cfg, providers, log = () => {}) {
  const brandNames = [cfg.brand, ...(cfg.aliases || [])].filter(Boolean);
  const competitors = cfg.competitors || [];
  const prompts = generatePrompts(cfg);

  const results = []; // { prompt, provider, mentioned, position, rankedList, competitorsFound, sources, error }

  for (const provider of providers) {
    for (const prompt of prompts) {
      log(`→ [${provider.label}] ${prompt}`);
      try {
        const { text, sources } = await provider.ask(prompt);
        const analysis = analyzeResponse(text, brandNames, competitors);
        results.push({ prompt, provider: provider.id, providerLabel: provider.label, ...analysis, sources, error: null });
      } catch (err) {
        results.push({ prompt, provider: provider.id, providerLabel: provider.label, mentioned: false, position: null, rankedList: [], competitorsFound: [], sources: [], error: String(err.message || err) });
      }
    }
  }

  return summarize(cfg, prompts, providers, results);
}

/** Agrega los resultados crudos en métricas + score. */
export function summarize(cfg, prompts, providers, results) {
  const valid = results.filter((r) => !r.error);
  const totalChecks = valid.length;
  const mentions = valid.filter((r) => r.mentioned).length;

  // Visibilidad global: % de respuestas donde aparece la marca.
  const visibilityScore = totalChecks ? Math.round((mentions / totalChecks) * 100) : 0;

  // Por modelo.
  const byProvider = providers.map((p) => {
    const rows = valid.filter((r) => r.provider === p.id);
    const m = rows.filter((r) => r.mentioned).length;
    const avgPos = rows.filter((r) => r.position).map((r) => r.position);
    return {
      id: p.id,
      label: p.label,
      color: p.color,
      total: rows.length,
      mentions: m,
      visibility: rows.length ? Math.round((m / rows.length) * 100) : 0,
      avgPosition: avgPos.length ? (avgPos.reduce((a, b) => a + b, 0) / avgPos.length).toFixed(1) : null,
    };
  });

  // Share of voice: menciones de la marca vs. menciones de competidores.
  const compCounts = {};
  let brandHits = 0;
  for (const r of valid) {
    if (r.mentioned) brandHits++;
    for (const c of r.competitorsFound) compCounts[c.name] = (compCounts[c.name] || 0) + 1;
  }
  const totalVoice = brandHits + Object.values(compCounts).reduce((a, b) => a + b, 0);
  const shareOfVoice = totalVoice ? Math.round((brandHits / totalVoice) * 100) : 0;
  const topCompetitors = Object.entries(compCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count }));

  // Fuentes más citadas (a nivel dominio) — dónde la IA va a buscar.
  const domainCounts = {};
  for (const r of valid) {
    for (const url of r.sources) {
      try {
        const d = new URL(url).hostname.replace(/^www\./, "");
        domainCounts[d] = (domainCounts[d] || 0) + 1;
      } catch {}
    }
  }
  const topSources = Object.entries(domainCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([domain, count]) => ({ domain, count }));

  // Prompts donde NO aparecemos = oportunidades.
  const gaps = valid.filter((r) => !r.mentioned).map((r) => ({ prompt: r.prompt, provider: r.providerLabel, winners: r.rankedList }));

  return {
    brand: cfg.brand,
    visibilityScore,
    shareOfVoice,
    totalChecks,
    mentions,
    byProvider,
    topCompetitors,
    topSources,
    gaps,
    recommendations: buildRecommendations({ visibilityScore, shareOfVoice, topCompetitors, topSources, gaps }),
    rawResults: results,
  };
}

/** Reglas simples → recomendaciones accionables. (Luego esto lo potenciamos con un LLM.) */
function buildRecommendations({ visibilityScore, shareOfVoice, topCompetitors, topSources, gaps }) {
  const recs = [];
  if (visibilityScore < 50) recs.push(`Tu visibilidad es baja (${visibilityScore}%). La IA no te nombra en la mitad de las consultas de tu categoría — es la prioridad #1.`);
  if (shareOfVoice < 30 && topCompetitors[0]) recs.push(`"${topCompetitors[0].name}" te gana en share of voice. Analizá qué páginas/contenido tiene que la IA está citando.`);
  if (topSources[0]) recs.push(`La IA cita seguido a ${topSources.slice(0, 3).map((s) => s.domain).join(", ")}. Conseguí estar listado/reseñado ahí.`);
  if (gaps.length) recs.push(`Tenés ${gaps.length} consultas donde no aparecés. Creá contenido que responda directamente esos prompts (comparativas, "best X for Y").`);
  if (!recs.length) recs.push("Buena visibilidad. Mantené el monitoreo semanal para detectar caídas y movimientos de competidores.");
  return recs;
}
