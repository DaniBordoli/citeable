"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function Login() {
  const [mode, setMode] = useState("signin"); // signin | signup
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
        setMsg("Cuenta creada. Si pide verificación, revisá tu email. Ya podés ingresar.");
        setMode("signin");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        window.location.href = "/";
      }
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-md mx-auto px-6 py-16">
      <div className="flex items-center gap-3 mb-10">
        <span className="w-7 h-7 rounded-lg grad-btn inline-block" />
        <span className="font-bold text-lg tracking-tight">Citeable</span>
      </div>

      <h1 className="text-2xl font-extrabold tracking-tight mb-1">
        {mode === "signup" ? "Crear cuenta" : "Ingresar"}
      </h1>
      <p className="text-muted mb-6 text-sm">
        {mode === "signup" ? "Empezá gratis, sin tarjeta." : "Bienvenido de vuelta."}
      </p>

      <form onSubmit={submit} className="bg-card border border-bordr rounded-2xl p-6 space-y-4">
        <label className="block">
          <span className="block text-sm text-muted mb-1.5">Email</span>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-bgsoft border border-bordr text-ink focus:outline-none focus:border-accent" />
        </label>
        <label className="block">
          <span className="block text-sm text-muted mb-1.5">Contraseña</span>
          <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-bgsoft border border-bordr text-ink focus:outline-none focus:border-accent" />
        </label>
        <button disabled={loading} className="grad-btn text-bg font-bold w-full py-3 rounded-xl disabled:opacity-60">
          {loading ? "…" : mode === "signup" ? "Crear cuenta" : "Ingresar"}
        </button>
      </form>

      {error && <p className="mt-4 text-sm text-red-300">{error}</p>}
      {msg && <p className="mt-4 text-sm text-accent2">{msg}</p>}

      <p className="mt-6 text-sm text-muted text-center">
        {mode === "signup" ? "¿Ya tenés cuenta?" : "¿No tenés cuenta?"}{" "}
        <button onClick={() => { setMode(mode === "signup" ? "signin" : "signup"); setError(""); setMsg(""); }}
          className="text-accent hover:underline">
          {mode === "signup" ? "Ingresá" : "Creá una"}
        </button>
      </p>
    </main>
  );
}
