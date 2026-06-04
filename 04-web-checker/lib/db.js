// Acceso a Supabase vía REST (PostgREST). Sin SDK: solo fetch.
// Si Supabase no está configurado, las funciones degradan a no-op / null,
// así la app sigue funcionando en local sin DB.

const URL = process.env.SUPABASE_URL?.replace(/\/$/, "");
const KEY = process.env.SUPABASE_SERVICE_KEY;

export function dbConfigured() {
  return !!(URL && KEY);
}

async function sb(path, { method = "GET", body, prefer } = {}) {
  const res = await fetch(`${URL}/rest/v1/${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      apikey: KEY,
      Authorization: `Bearer ${KEY}`,
      ...(prefer ? { Prefer: prefer } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

/** Upsert del project por (brand, category). Devuelve la fila (con id). */
export async function getOrCreateProject(cfg) {
  if (!dbConfigured()) return null;
  const row = {
    brand: cfg.brand,
    category: cfg.category,
    aliases: cfg.aliases || [],
    competitors: cfg.competitors || [],
    use_case: cfg.useCase || null,
    email: cfg.email || null,
    user_id: cfg.user_id || null,
  };
  // upsert sobre la unique (brand_key, category_key)
  const data = await sb("projects?on_conflict=brand_key,category_key", {
    method: "POST",
    body: row,
    prefer: "resolution=merge-duplicates,return=representation",
  });
  return Array.isArray(data) ? data[0] : data;
}

/** Inserta un run (chequeo) asociado al project. */
export async function saveRun(projectId, report) {
  if (!dbConfigured() || !projectId) return null;
  const row = {
    project_id: projectId,
    visibility_score: report.visibilityScore ?? 0,
    share_of_voice: report.shareOfVoice ?? 0,
    total_checks: report.totalChecks ?? 0,
    mentions: report.mentions ?? 0,
    report,
  };
  const data = await sb("runs", { method: "POST", body: row, prefer: "return=representation" });
  return Array.isArray(data) ? data[0] : data;
}

/** Lista los runs de un project (más nuevo primero). */
export async function listRuns(projectId, limit = 60) {
  if (!dbConfigured() || !projectId) return [];
  return (await sb(`runs?project_id=eq.${projectId}&order=created_at.desc&limit=${limit}`)) || [];
}

/** Lista projects que tienen email (para el reporte semanal). */
export async function listProjectsWithEmail(limit = 500) {
  if (!dbConfigured()) return [];
  return (await sb(`projects?email=not.is.null&order=created_at.asc&limit=${limit}`)) || [];
}

/** Convierte una fila de project en el cfg que usa el checker. */
export function projectToCfg(project) {
  return {
    brand: project.brand,
    aliases: Array.isArray(project.aliases) ? project.aliases : [],
    category: project.category,
    competitors: Array.isArray(project.competitors) ? project.competitors : [],
    useCase: project.use_case || "",
    promptCount: 5,
  };
}

/** Busca un project por marca+categoría (case-insensitive). */
export async function findProject(brand, category) {
  if (!dbConfigured()) return null;
  const b = encodeURIComponent((brand || "").toLowerCase());
  const c = encodeURIComponent((category || "").toLowerCase());
  const data = await sb(`projects?brand_key=eq.${b}&category_key=eq.${c}&limit=1`);
  return Array.isArray(data) && data.length ? data[0] : null;
}

/** Suscripción de un usuario (auth.users.id). */
export async function getSubscriptionByUser(userId) {
  if (!dbConfigured() || !userId) return null;
  const data = await sb(`subscriptions?user_id=eq.${encodeURIComponent(userId)}&limit=1`);
  return Array.isArray(data) && data.length ? data[0] : null;
}

/** Upsert de la suscripción (lo llama el webhook de LemonSqueezy). */
export async function listLeads(limit = 200) {
  if (!dbConfigured()) return [];
  return (await sb(`leads?order=created_at.desc&limit=${limit}`)) || [];
}

export async function listSubscriptions(limit = 200) {
  if (!dbConfigured()) return [];
  return (await sb(`subscriptions?order=created_at.desc&limit=${limit}`)) || [];
}

export async function upsertSubscription(row) {
  if (!dbConfigured()) return null;
  const data = await sb("subscriptions?on_conflict=user_id", {
    method: "POST",
    body: { ...row, updated_at: new Date().toISOString() },
    prefer: "resolution=merge-duplicates,return=representation",
  });
  return Array.isArray(data) ? data[0] : data;
}
