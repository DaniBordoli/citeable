"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, DollarSign, CreditCard } from "lucide-react";

function fmt(d) {
  if (!d) return "—";
  const date = new Date(d);
  return date.toLocaleString("es-AR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

export default function Admin() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Error");
        setData(j);
      })
      .catch((e) => setError(String(e.message || e)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="max-w-5xl mx-auto px-6 py-12">
      <div className="flex items-center gap-3 mb-10">
        <a href="/" className="flex items-center gap-3">
          <span className="w-7 h-7 rounded-lg grad-btn inline-block" />
          <span className="font-bold text-lg tracking-tight">Citeable</span>
        </a>
        <span className="ml-auto text-sm text-muted">Admin</span>
      </div>

      <h1 className="text-3xl font-extrabold tracking-tight mb-8">Panel</h1>

      {loading && <p className="text-muted">Cargando…</p>}
      {error && (
        <Card><CardContent className="text-sm text-red-300">{error} {error.includes("autorizado") && "— ingresá con tu email de admin."}</CardContent></Card>
      )}

      {data && (
        <div className="space-y-8">
          {/* Métricas */}
          <div className="grid sm:grid-cols-3 gap-4">
            <Metric icon={<Users size={18} />} label="Leads (emails)" value={data.counts.leads} />
            <Metric icon={<CreditCard size={18} />} label="Clientes pagos" value={data.counts.paying} />
            <Metric icon={<DollarSign size={18} />} label="MRR (USD)" value={`$${data.counts.mrr}`} />
          </div>

          {/* Suscripciones */}
          <Card>
            <CardHeader><CardTitle>Quién adquirió el producto</CardTitle></CardHeader>
            <CardContent>
              {data.subscriptions.length === 0 ? (
                <p className="text-sm text-muted">Todavía no hay suscripciones.</p>
              ) : (
                <div className="space-y-2">
                  {data.subscriptions.map((s, i) => (
                    <div key={i} className="flex items-center justify-between text-sm border-b border-bordr/60 py-2 last:border-0">
                      <span className="truncate">{s.email || "—"}</span>
                      <span className="flex items-center gap-3">
                        <Badge>{s.plan}</Badge>
                        <Badge variant={s.status === "active" ? "success" : "muted"}>{s.status}</Badge>
                        <span className="text-muted text-xs w-24 text-right">{fmt(s.created_at)}</span>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Leads con origen */}
          <Card>
            <CardHeader><CardTitle>De dónde entran los usuarios</CardTitle></CardHeader>
            <CardContent>
              {data.leads.length === 0 ? (
                <p className="text-sm text-muted">Sin leads todavía.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-muted text-xs uppercase tracking-wider">
                        <th className="text-left font-medium pb-2">Email</th>
                        <th className="text-left font-medium pb-2">Origen</th>
                        <th className="text-left font-medium pb-2 hidden sm:table-cell">Campaña</th>
                        <th className="text-right font-medium pb-2">Fecha/hora</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.leads.map((l, i) => (
                        <tr key={i} className="border-b border-bordr/60 last:border-0">
                          <td className="py-2 truncate max-w-[180px]">{l.email}</td>
                          <td className="py-2"><Badge variant="muted">{l.source}</Badge></td>
                          <td className="py-2 text-muted hidden sm:table-cell">{l.utm_campaign || "—"}</td>
                          <td className="py-2 text-right text-muted text-xs">{fmt(l.created_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </main>
  );
}

function Metric({ icon, label, value }) {
  return (
    <Card>
      <CardContent className="py-5">
        <div className="flex items-center gap-2 text-muted text-xs uppercase tracking-widest">{icon}{label}</div>
        <div className="text-3xl font-extrabold mt-2">{value}</div>
      </CardContent>
    </Card>
  );
}
