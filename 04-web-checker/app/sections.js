// Secciones de marketing + CTA de conversión para la home.

export function UpgradeCTA() {
  return (
    <div className="mt-8 rounded-2xl border border-accent/40 bg-gradient-to-br from-card to-bgsoft p-6 text-center">
      <h3 className="text-lg font-bold">Esto fue un chequeo. Imaginá tenerlo cada semana, en automático.</h3>
      <p className="text-muted text-sm mt-2 max-w-md mx-auto">
        Creá tu cuenta para monitoreo semanal por email, más prompts, todos los modelos de IA y seguimiento de competidores.
      </p>
      <div className="flex gap-3 justify-center mt-5 flex-wrap">
        <a href="/login" className="grad-btn text-bg font-bold px-6 py-2.5 rounded-xl text-sm">Crear cuenta gratis</a>
        <a href="/pricing" className="border border-bordr px-6 py-2.5 rounded-xl text-sm font-semibold hover:border-accent transition">Ver planes</a>
      </div>
    </div>
  );
}

export function TrustStrip() {
  const models = [
    { n: "ChatGPT", c: "#10a37f" },
    { n: "Perplexity", c: "#8e5cff" },
    { n: "Google AI", c: "#4285f4" },
    { n: "Gemini", c: "#1a73e8" },
    { n: "Claude", c: "#d97757" },
  ];
  return (
    <div className="mt-10 text-center">
      <p className="text-xs uppercase tracking-widest text-muted mb-4">Rastrea tu marca en</p>
      <div className="flex flex-wrap justify-center gap-x-6 gap-y-3">
        {models.map((m) => (
          <span key={m.n} className="flex items-center gap-2 text-sm font-semibold text-ink/80">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: m.c }} />
            {m.n}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Sections() {
  return (
    <>
      <TrustStrip />
      {/* Por qué importa */}
      <section className="mt-20">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-center">
          Tus clientes le preguntan a la IA <span className="grad-text">antes que a Google</span>
        </h2>
        <p className="text-muted text-center max-w-xl mx-auto mt-3">
          Si el asistente no te nombra, no existís en ese momento de compra. Citeable convierte esa caja negra en un dashboard.
        </p>
        <div className="grid sm:grid-cols-3 gap-4 mt-10">
          {[
            { icon: "🔍", t: "Medí todos los modelos", d: "Corremos los prompts que usan tus compradores en ChatGPT, Perplexity, Gemini y Google AI." },
            { icon: "⚔️", t: "Mirá quién te gana", d: "Descubrí qué competidores recomienda la IA en vez de tuyo, y qué fuentes cita para hacerlo." },
            { icon: "📈", t: "Recibí un plan de acción", d: "No solo métricas: pasos concretos para que te citen — qué crear, dónde aparecer, qué arreglar." },
          ].map((f) => (
            <div key={f.t} className="bg-bgsoft border border-bordr rounded-xl p-5">
              <div className="text-2xl mb-3">{f.icon}</div>
              <div className="font-semibold mb-1">{f.t}</div>
              <p className="text-sm text-muted">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="mt-16 grid sm:grid-cols-3 gap-4 text-center">
        {[
          { n: "~25%", l: "caída proyectada del tráfico de búsqueda tradicional para 2026" },
          { n: "800M+", l: "usuarios semanales de ChatGPT pidiendo recomendaciones" },
          { n: "60%", l: "de las búsquedas de Google ya muestran respuestas de IA" },
        ].map((s) => (
          <div key={s.n} className="bg-card border border-bordr rounded-xl p-6">
            <div className="text-3xl font-extrabold grad-text">{s.n}</div>
            <div className="text-xs text-muted mt-2">{s.l}</div>
          </div>
        ))}
      </section>

      {/* Cómo funciona */}
      <section className="mt-16">
        <h2 className="text-2xl font-extrabold tracking-tight text-center mb-8">Cómo funciona</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { n: "1", t: "Cargás tu marca", d: "Tu marca, categoría y competidores. 30 segundos." },
            { n: "2", t: "Consultamos la IA", d: "Corremos los prompts de compra reales en varios modelos." },
            { n: "3", t: "Recibís tu score", d: "Visibilidad, quién te gana, qué fuentes citan y qué hacer." },
          ].map((s) => (
            <div key={s.n} className="flex gap-4 items-start bg-bgsoft border border-bordr rounded-xl p-5">
              <span className="grad-btn text-bg font-extrabold w-8 h-8 rounded-lg flex items-center justify-center shrink-0">{s.n}</span>
              <div>
                <div className="font-semibold">{s.t}</div>
                <p className="text-sm text-muted mt-1">{s.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
