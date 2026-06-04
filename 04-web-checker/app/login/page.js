"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { track, identify } from "@/lib/analytics";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Login() {
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError(""); setMsg(""); setLoading(true);
    try {
      const supabase = createClient();
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        track("signup", { email });
        identify(email, { email });
        setMsg("Cuenta creada. Revisá tu email si pide verificación. Ya podés ingresar.");
        setMode("signin");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        identify(email, { email });
        window.location.href = "/";
      }
    } catch (err) { setError(err.message || String(err)); } finally { setLoading(false); }
  }

  return (
    <main className="max-w-md mx-auto px-6 py-16">
      <a href="/" className="flex items-center gap-3 mb-10">
        <span className="w-7 h-7 rounded-lg grad-btn inline-block" />
        <span className="font-bold text-lg tracking-tight">Citeable</span>
      </a>

      <h1 className="text-2xl font-extrabold tracking-tight mb-1">{mode === "signup" ? "Crear cuenta" : "Ingresar"}</h1>
      <p className="text-muted mb-6 text-sm">{mode === "signup" ? "Empezá gratis, sin tarjeta." : "Bienvenido de vuelta."}</p>

      <Card>
        <CardContent className="py-6">
          <form onSubmit={submit} className="space-y-4">
            <label className="block">
              <span className="block text-sm text-muted mb-1.5">Email</span>
              <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <label className="block">
              <span className="block text-sm text-muted mb-1.5">Contraseña</span>
              <Input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            <Button type="submit" disabled={loading} className="w-full">{loading ? "…" : mode === "signup" ? "Crear cuenta" : "Ingresar"}</Button>
          </form>
        </CardContent>
      </Card>

      {error && <p className="mt-4 text-sm text-red-300">{error}</p>}
      {msg && <p className="mt-4 text-sm text-accent2">{msg}</p>}

      <p className="mt-6 text-sm text-muted text-center">
        {mode === "signup" ? "¿Ya tenés cuenta?" : "¿No tenés cuenta?"}{" "}
        <button onClick={() => { setMode(mode === "signup" ? "signin" : "signup"); setError(""); setMsg(""); }} className="text-accent hover:underline">
          {mode === "signup" ? "Ingresá" : "Creá una"}
        </button>
      </p>
    </main>
  );
}
