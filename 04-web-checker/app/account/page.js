"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function Account() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/account").then((r) => r.json()).then(setData).finally(() => setLoading(false));
  }, []);

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  return (
    <main className="max-w-2xl mx-auto px-6 py-12">
      <div className="flex items-center gap-3 mb-10">
        <a href="/" className="flex items-center gap-3">
          <span className="w-7 h-7 rounded-lg grad-btn inline-block" />
          <span className="font-bold text-lg tracking-tight">Citeable</span>
        </a>
        <a href="/" className="ml-auto text-sm text-muted hover:text-ink transition">← Volver</a>
      </div>

      <h1 className="text-3xl font-extrabold tracking-tight mb-8">Mi cuenta</h1>

      {loading && <p className="text-muted">Cargando…</p>}

      {!loading && (!data || !data.user) && (
        <Card><CardContent className="py-6 text-center">
          <p className="text-muted mb-4">No estás logueado.</p>
          <a href="/login"><Button>Ingresar</Button></a>
        </CardContent></Card>
      )}

      {!loading && data && data.user && (
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Cuenta</CardTitle></CardHeader>
            <CardContent><div className="text-ink">{data.user.email}</div></CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Plan actual</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-3">
                <span className="text-2xl font-extrabold">{data.plan.name}</span>
                <span className="text-muted">${data.plan.price}/mes</span>
                {data.subscription && <Badge variant={data.subscription.status === "active" ? "success" : "muted"}>{data.subscription.status}</Badge>}
              </div>
              {data.subscription?.current_period_end && (
                <div className="mt-2 text-sm text-muted">Renueva el {new Date(data.subscription.current_period_end).toLocaleDateString()}</div>
              )}
              {!data.subscription && <div className="mt-2 text-sm text-muted">Estás en el plan gratuito.</div>}

              <div className="flex gap-3 mt-5 flex-wrap">
                {data.subscription?.customer_portal ? (
                  <a href={data.subscription.customer_portal} target="_blank" rel="noreferrer"><Button variant="outline">Gestionar suscripción</Button></a>
                ) : (
                  <a href="/pricing"><Button>{data.plan.id === "free" ? "Ver planes" : "Cambiar de plan"}</Button></a>
                )}
                <Button variant="ghost" onClick={signOut}>Cerrar sesión</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </main>
  );
}
