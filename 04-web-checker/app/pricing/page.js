"use client";

import { PLANS, PLAN_ORDER, checkoutUrl } from "@/lib/plans";

const FEATURES = {
  free: ["5 prompts por chequeo", "2 modelos de IA", "Reporte on-demand"],
  starter: ["25 prompts por chequeo", "2 modelos de IA", "Reporte semanal por email", "Hasta 5 competidores"],
  pro: ["100 prompts por chequeo", "Todos los modelos (4)", "Reporte semanal por email", "Hasta 8 competidores", "Chequeo diario"],
  agency: ["Todo lo de Pro", "Varias marcas", "Reportes white-label", "Soporte prioritario"],
};

export default function Pricing() {
  return (
    <main className="max-w-5xl mx-auto px-6 py-12">
      <div className="flex items-center gap-3 mb-12">
        <a href="/" className="flex items-center gap-3">
          <span className="w-7 h-7 rounded-lg grad-btn inline-block" />
          <span className="font-bold text-lg tracking-tight">Citeable</span>
        </a>
        <a href="/login" className="ml-auto text-sm text-muted hover:text-ink transition">Ingresar</a>
      </div>

      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold tracking-tight">Planes</h1>
        <p className="text-muted mt-3">Los grandes cobran $200-500/mes. Nosotros, una fracción.</p>
      </div>

      <div className="grid md:grid-cols-4 gap-5">
        {PLAN_ORDER.map((id) => {
          const p = PLANS[id];
          const url = checkoutUrl(id);
          const highlight = id === "pro";
          return (
            <div key={id}
              className={`rounded-2xl border p-6 flex flex-col ${highlight ? "border-accent bg-card" : "border-bordr bg-bgsoft"}`}>
              {highlight && <div className="text-xs font-bold text-accent2 mb-2">MÁS ELEGIDO</div>}
              <div className="font-bold text-lg">{p.name}</div>
              <div className="mt-2 mb-1">
                <span className="text-3xl font-extrabold">${p.price}</span>
                <span className="text-muted text-sm">/mes</span>
              </div>
              <p className="text-sm text-muted mb-5 min-h-[40px]">{p.blurb}</p>

              {id === "free" ? (
                <a href="/" className="text-center border border-bordr rounded-xl py-2.5 text-sm font-semibold hover:border-accent transition">
                  Empezar gratis
                </a>
              ) : url ? (
                <a href={url} className="text-center grad-btn text-bg rounded-xl py-2.5 text-sm font-bold">
                  Elegir {p.name}
                </a>
              ) : (
                <span className="text-center border border-bordr rounded-xl py-2.5 text-sm text-muted">Próximamente</span>
              )}

              <ul className="mt-6 space-y-2 text-sm">
                {FEATURES[id].map((f) => (
                  <li key={f} className="flex gap-2"><span className="text-accent2">✓</span><span className="text-muted">{f}</span></li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <p className="text-center text-xs text-muted mt-10">
        Pagos procesados por LemonSqueezy. Cancelás cuando quieras.
      </p>
    </main>
  );
}
