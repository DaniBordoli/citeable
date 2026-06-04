"use client";

import { useEffect, useState } from "react";
import { Sections, UpgradeCTA } from "./sections";
import { createClient } from "@/lib/supabase/client";
import { track } from "@/lib/analytics";
import { getAttribution } from "@/lib/attribution";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function Bar({ pct }) {
  return (
    <div className="h-2 w-full rounded-full bg-bgsoft overflow-hidden">
      <div className="h-full grad-btn rounded-full transition-all" style={{ width: `${pct}%` }} />
    </div>
  );
}

function ScoreRing({ pct }) {
  const r = 52, circ = 2 * Math.PI * r;
  const off = circ - (pct / 100) * circ;
  return (
    <div className="relative w-32 h-32">
      <svg viewBox="0 0 120 120" className="w-32 h-32 -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#232836" strokeWidth="10" />
        <circle cx="60" cy="60" r={r} fill="none" stroke="url(#g)" strokeWidth="10" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={off} />
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6c8cff" />
            <stop offset="100%" stopColor="#3ddc97" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-extrabold">{pct}%</span>
        <span className="text-[11px] text-muted">visibilidad</span>
      </div>
    </div>
  );
}

export default function Home() {
  const [form, setForm] = useState({ brand: "", category: "", competitors: "", useCase: "", email: "" });
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return;
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUser(data?.user || null));
  }, []);

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.reload();
  }

  function fillExample() {
    setForm({
      ...form,
      brand: "Linear",
      category: "project management software for engineering teams",
      competitors: "Jira, Asana, Notion, Trello",
      useCase: "startups",
    });
  }

  const upd = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError(""); setReport(null); setLoading(true);
    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, attribution: getAttribution() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Algo salió mal.");
      setReport(data.report);
      track("check_run", { plan: data.plan, visibility: data.report?.visibilityScore });
    } catch (err) {
      setError(String(err.message || err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-3xl mx-auto px-6 py-12">
      {/* Header */}
      <div className="flex items-center gap-3 mb-10">
        <span className="w-7 h-7 rounded-lg grad-btn inline-block" />
        <span className="font-bold text-lg tracking-tight">Citeable</span>
        <nav className="ml-auto flex items-center gap-5 text-sm text-muted">
          <a href="/history" className="hover:text-ink transition">Histórico</a>
          <a href="/pricing" className="hover:text-ink transition">Planes</a>
          {user ? (
            <span className="flex items-center gap-3">
              <a href="/account" className="text-ink hover:underline hidden sm:inline">{user.email}</a>
              <button onClick={signOut} className="hover:text-ink transition">Salir</button>
            </span>
          ) : (
            <a href="/login" className="hover:text-ink transition">Ingresar</a>
          )}
        </nav>
      </div>

      {/* Hero */}
      <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
        Does AI <span className="grad-text">recommend your product</span>?
      </h1>
      <p className="text-muted mt-3 mb-8 text-lg">
        Corremos las preguntas que tus compradores le hacen a la IA y te decimos si te menciona, quién te gana y cómo aparecer más.
      </p>

      {/* Form */}
      <form onSubmit={submit} className="bg-card border border-bordr rounded-2xl p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Tu marca *" placeholder="Linear" value={form.brand} onChange={upd("brand")} />
          <Field label="Caso de uso (opcional)" placeholder="startups" value={form.useCase} onChange={upd("useCase")} />
        </div>
        <Field label="Categoría *" placeholder="project management software for engineering teams" value={form.category} onChange={upd("category")} />
        <Field label="Competidores (separados por coma)" placeholder="Jira, Asana, Notion, Trello" value={form.competitors} onChange={upd("competitors")} />
        <Field label="Email (para enviarte el reporte completo)" placeholder="you@startup.com" value={form.email} onChange={upd("email")} type="email" />
        <Button type="submit" size="lg" disabled={loading} className="w-full">
          {loading ? "Analizando la IA…" : "Correr mi visibility check gratis"}
        </Button>
        <p className="text-xs text-muted text-center">
          Gratis · 5 prompts · sin tarjeta · <button type="button" onClick={fillExample} className="text-accent hover:underline">probar con un ejemplo</button>
        </p>
      </form>

      {error && <div className="mt-6 p-4 rounded-xl border border-red-500/40 bg-red-500/10 text-red-300 text-sm">{error}</div>}

      {loading && <p className="mt-8 text-center text-muted animate-pulse">Consultando a los modelos… esto tarda ~10-20s.</p>}

      {report && <Report report={report} />}

      {!report && !loading && <Sections />}

      <footer className="mt-16 pt-8 border-t border-bordr text-center text-sm text-muted">
        Citeable · Generative Engine Optimization for founders
      </footer>
    </main>
  );
}

function Field({ label, ...props }) {
  return (
    <label className="block">
      <span className="block text-sm text-muted mb-1.5">{label}</span>
      <Input {...props} />
    </label>
  );
}

function Report({ report }) {
  return (
    <div className="mt-10 space-y-6">
      {/* Scores */}
      <div className="bg-card border border-bordr rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-8">
        <ScoreRing pct={report.visibilityScore} />
        <div className="flex-1 w-full space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-1"><span className="text-muted">Share of voice (vs. competidores)</span><span className="font-semibold">{report.shareOfVoice}%</span></div>
            <Bar pct={report.shareOfVoice} />
          </div>
          <p className="text-sm text-muted">
            Tu marca apareció en <span className="text-ink font-semibold">{report.mentions} de {report.totalChecks}</span> respuestas analizadas.
          </p>
        </div>
      </div>

      {/* Por modelo */}
      <div className="bg-card border border-bordr rounded-2xl p-6">
        <h3 className="text-xs uppercase tracking-widest text-muted mb-4">Por modelo</h3>
        <div className="space-y-3">
          {report.byProvider.filter((p) => p.total > 0).map((p) => (
            <div key={p.id} className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: p.color }} />
              <span className="w-40 text-sm font-medium truncate">{p.label}</span>
              <div className="flex-1"><Bar pct={p.visibility} /></div>
              <span className="text-sm w-12 text-right">{p.visibility}%</span>
              <span className="text-xs text-muted w-20 text-right">pos. {p.avgPosition ?? "—"}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Competidores + Fuentes */}
      <div className="grid sm:grid-cols-2 gap-6">
        <div className="bg-card border border-bordr rounded-2xl p-6">
          <h3 className="text-xs uppercase tracking-widest text-muted mb-4">Competidores más citados</h3>
          {report.topCompetitors.length ? (
            <ul className="space-y-2">
              {report.topCompetitors.slice(0, 6).map((t) => (
                <li key={t.name} className="flex justify-between text-sm"><span>{t.name}</span><span className="text-muted">{t.count}</span></li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted">Ninguno detectado.</p>}
        </div>
        <div className="bg-card border border-bordr rounded-2xl p-6">
          <h3 className="text-xs uppercase tracking-widest text-muted mb-4">Fuentes que cita la IA</h3>
          {report.topSources.length ? (
            <ul className="space-y-2">
              {report.topSources.slice(0, 6).map((s) => (
                <li key={s.domain} className="flex justify-between text-sm"><span className="truncate">{s.domain}</span><span className="text-muted">{s.count}</span></li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted">Sin fuentes (los modelos sin búsqueda web no citan).</p>}
        </div>
      </div>

      {/* Recomendaciones */}
      <div className="bg-card border border-bordr rounded-2xl p-6">
        <h3 className="text-xs uppercase tracking-widest text-muted mb-4">📋 Qué hacer ahora</h3>
        <ol className="space-y-3">
          {report.recommendations.map((r, i) => (
            <li key={i} className="flex gap-3 text-sm">
              <span className="grad-text font-bold">{i + 1}.</span><span>{r}</span>
            </li>
          ))}
        </ol>
      </div>

      {report.errors?.length > 0 && (
        <p className="text-xs text-muted">⚠ {report.errors.length} chequeo(s) fallaron: {report.errors[0].error.slice(0, 100)}</p>
      )}

      <UpgradeCTA />
    </div>
  );
}
