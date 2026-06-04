"use client";

import { useEffect, useState } from "react";
import { PLANS, PLAN_ORDER, checkoutUrl } from "@/lib/plans";
import { createClient } from "@/lib/supabase/client";
import { track } from "@/lib/analytics";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";

const FEATURES = {
  free: ["5 prompts por chequeo", "2 modelos de IA", "Reporte on-demand"],
  starter: ["25 prompts por chequeo", "2 modelos", "Reporte semanal", "5 competidores"],
  pro: ["100 prompts por chequeo", "Todos los modelos", "Reporte semanal", "8 competidores"],
  agency: ["Todo lo de Pro", "Varias marcas", "White-label", "Soporte prioritario"],
};

export default function Pricing() {
  const [user, setUser] = useState(null);
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return;
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUser(data?.user || null));
  }, []);

  function buildCheckout(planId) {
    const base = checkoutUrl(planId);
    if (!base) return null;
    if (!user) return "/login";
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
        <a href="/" className="flex items-center gap-3"><span className="w-7 h-7 rounded-lg grad-btn inline-block" /><span className="font-bold text-lg tracking-tight">Citeable</span></a>
        <span className="ml-auto text-sm text-muted">{user ? <a href="/account" className="hover:text-ink transition">{user.email}</a> : <a href="/login" className="hover:text-ink transition">Ingresar</a>}</span>
      </div>

      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold tracking-tight">Planes</h1>
        <p className="text-muted mt-3">Los grandes cobran $200-500/mes. Nosotros, una fracción.</p>
      </div>

      <div className="grid md:grid-cols-4 gap-5">
        {PLAN_ORDER.map((id) => {
          const p = PLANS[id];
          const url = id === "free" ? "/" : buildCheckout(id);
          const highlight = id === "pro";
          return (
            <Card key={id} className={highlight ? "border-accent" : "bg-bgsoft"}>
              <CardContent className="py-6 flex flex-col h-full">
                {highlight && <Badge variant="success" className="self-start mb-2">Más elegido</Badge>}
                <div className="font-bold text-lg">{p.name}</div>
                <div className="mt-2 mb-1"><span className="text-3xl font-extrabold">${p.price}</span><span className="text-muted text-sm">/mes</span></div>
                <p className="text-sm text-muted mb-5 min-h-[40px]">{p.blurb}</p>

                {id === "free" ? (
                  <a href="/"><Button variant="outline" className="w-full">Empezar gratis</Button></a>
                ) : url ? (
                  <a href={url} onClick={() => track("checkout_clicked", { plan: id })}><Button className="w-full">{user ? `Elegir ${p.name}` : "Ingresar"}</Button></a>
                ) : (
                  <Button variant="outline" disabled className="w-full">Próximamente</Button>
                )}

                <ul className="mt-6 space-y-2 text-sm">
                  {FEATURES[id].map((f) => (<li key={f} className="flex gap-2 text-muted"><Check size={16} className="text-accent2 shrink-0 mt-0.5" />{f}</li>))}
                </ul>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <p className="text-center text-xs text-muted mt-10">Pagos procesados por LemonSqueezy. Cancelás cuando quieras.</p>
    </main>
  );
}
