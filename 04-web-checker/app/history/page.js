"use client";

import { useState } from "react";

export default function History() {
  const [form, setForm] = useState({ brand: "", category: "" });
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function load(e) {
    e.preventDefault();
    setError(""); setData(null); setLoading(true);
    try {
      const qs = new URLSearchParams(form).toString();
      const res = await fetch(`/api/history?${qs}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Error");
      setData(json);
    } catch (err) {
      setError(String(err.message || err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-3xl mx-auto px-6 py-12">
      <div className="flex items-center gap-3 mb-10">
        <span className="w-7 h-7 rounded-lg grad-btn inline-block" />
        <span className="font-bold text-lg tracking-tight">Citeable</span>
        <a href="/" className="ml-auto text-sm text-muted hover:text-ink transition">← Volver al checker</a>
      </div>

      <h1 className="text-3xl font-extrabold tracking-tight">Histórico de visibilidad</h1>
      <p className="text-muted mt-2 mb-8">Evolución de tu visibilidad en IA a lo largo del tiempo.</p>

      <form onSubmit={load} className="bg-card border border-bordr rounded-2xl p-6 grid sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
        <label className="block">
          <span className="block text-sm text-muted mb-1.5">Marca</span>
          <input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })}
            placeholder="Linear" className="w-full px-4 py-3 rounded-xl bg-bgsoft border border-bordr text-ink focus:outline-none focus:border-accent" />
        </label>
        <label className="block">
          <span className="block text-sm text-muted mb-1.5">Categoría</span>
          <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
            placeholder="project management software..." className="w-full px-4 py-3 rounded-xl bg-bgsoft border border-bordr text-ink focus:outline-none focus:border-accent" />
        </label>
        <button disabled={loading} className="grad-btn text-bg font-bold px-6 py-3 rounded-xl disabled:opacity-60">
          {loading ? "…" : "Ver"}
        </button>
      </form>

      {error && <div className="mt-6 p-4 rounded-xl border border-red-500/40 bg-red-500/10 text-red-300 text-sm">{error}</div>}

      {data && data.runs?.length === 0 && (
        <p className="mt-8 text-muted">Todavía no hay chequeos guardados para esta marca. Corré un check primero.</p>
      )}

      {data && data.runs?.length > 0 && <Trend runs={data.runs} project={data.project} />}
    </main>
  );
}

function Trend({ runs, project }) {
  const last = runs[runs.length - 1];
  const first = runs[0];
  const delta = last.visibility - first.visibility;

  return (
    <div className="mt-10 space-y-6">
      <div className="bg-card border border-bordr rounded-2xl p-6">
        <div className="flex items-baseline gap-3 mb-1">
          <span className="text-xs uppercase tracking-widest text-muted">{project.brand}</span>
          {runs.length > 1 && (
            <span className={`text-sm font-semibold ${delta >= 0 ? "text-accent2" : "text-red-400"}`}>
              {delta >= 0 ? "▲" : "▼"} {Math.abs(delta)} pts desde el primer chequeo
            </span>
          )}
        </div>
        <LineChart runs={runs} />
        <div className="flex gap-6 mt-4 text-sm">
          <span className="flex items-center gap-2"><span className="w-3 h-1 rounded bg-accent inline-block" /> Visibilidad</span>
          <span className="flex items-center gap-2"><span className="w-3 h-1 rounded bg-accent2 inline-block" /> Share of voice</span>
        </div>
      </div>

      <div className="bg-card border border-bordr rounded-2xl p-6">
        <h3 className="text-xs uppercase tracking-widest text-muted mb-4">Chequeos ({runs.length})</h3>
        <div className="space-y-1.5 text-sm">
          {[...runs].reverse().map((r, i) => (
            <div key={i} className="flex justify-between border-b border-bordr/60 py-1.5 last:border-0">
              <span className="text-muted">{new Date(r.date).toLocaleDateString()}</span>
              <span>Vis. <b>{r.visibility}%</b> · SoV <b>{r.shareOfVoice}%</b> · {r.mentions}/{r.total}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Mini gráfico de líneas inline (sin dependencias).
function LineChart({ runs }) {
  const W = 600, H = 160, P = 10;
  const n = runs.length;
  const x = (i) => (n === 1 ? W / 2 : P + (i * (W - 2 * P)) / (n - 1));
  const y = (v) => H - P - (v / 100) * (H - 2 * P);
  const path = (key) => runs.map((r, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(r[key]).toFixed(1)}`).join(" ");

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-40">
      {[0, 25, 50, 75, 100].map((g) => (
        <line key={g} x1={P} x2={W - P} y1={y(g)} y2={y(g)} stroke="#232836" strokeWidth="1" />
      ))}
      <path d={path("visibility")} fill="none" stroke="#6c8cff" strokeWidth="2.5" strokeLinejoin="round" />
      <path d={path("shareOfVoice")} fill="none" stroke="#3ddc97" strokeWidth="2.5" strokeLinejoin="round" />
      {runs.map((r, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(r.visibility)} r="3" fill="#6c8cff" />
          <circle cx={x(i)} cy={y(r.shareOfVoice)} r="3" fill="#3ddc97" />
        </g>
      ))}
    </svg>
  );
}
