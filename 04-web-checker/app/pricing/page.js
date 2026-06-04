"use client";

import { useEffect, useState } from "react";
import { PLANS, PLAN_ORDER, checkoutUrl } from "@/lib/plans";
import { createClient } from "@/lib/supabase/client";

const FEATURES = {
  free: ["5 prompts por chequeo", "2 modelos de IA", "Reporte on-demand"],
  starter: ["25 prompts por chequeo", "2 modelos de IA", "Reporte semanal por email", "Hasta 5 competidores"],
  pro: ["100 prompts por chequeo", "Todos los modelos (4)", "Reporte semanal por email", "Hasta 8 competidores", "Chequeo diario"],
  agency: ["Todo lo de Pro", "Varias marcas", "Reportes white-label", "Soporte prioritario"],
};

export default function Pricing() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return;
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUser(data?.user || null));
  }, []);

  // Arma la URL de checkout con el user_id/email para que el webhook vincule el pago al usuario.
  function buildCheckout(planId) {
    const base = checkoutUrl(planId);
    if (!base) return null;
    if (!user) return "/login"; // requiere estar logueado
    const sep = base.includes("?") ? "&" : "?";
    const params = new URLSearchParams();
    params.set("checkout[email]", user.email || "");
    params.set("checkout[custom][user_id]", user.id);
    params.set("checkout[custom][plan]", planId);
    return `${base}${sep}${params.toString()}`;
  }

  return (
    <main className="max-w-5xl mx-auto px-6 py-12">
      <div className="flex items-center gap-3 mb-12">
        <a href="/" className="flex items-center gap-3">
          <span className="w-7 h-7 rounded-lg grad-btn inline-block" />
          <span className="font-bold text-lg tracking-tight">Citeable</span>
        </a>
        <span className="ml-auto text-sm text-muted">
          {user ? user.email : <a href="/login" className="hover:text-ink transition">Ingresar</a>}
        </span>
      </div>

      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold tracking-tight">Planes</h1>
        <p className="text-muted mt-3">Los grandes cobran $200-500/mes. Nosotros, una fracción.</p>
        {!user && <p className="text-sm text-accent2 mt-2">Creá tu cuenta para suscribirte.</p>}
      </div>

      <div className="grid md:grid-cols-4 gap-5">
        {PLAN_ORDER.map((id) => {
          const p = PLANS[id];
          const url = id === "free" ? "/" : buildCheckout(id);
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
                  {user ? `Elegir ${p.name}` : "Ingresar para suscribirse"}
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
