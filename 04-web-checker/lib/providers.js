// Providers con interfaz común: { id, label, color, enabled, ask(prompt) -> {text, sources[]} }
// Las keys se leen de las env vars del servidor (NUNCA del cliente).

function buildOpenAI() {
  const key = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  return {
    id: "openai", label: "ChatGPT (OpenAI)", color: "#10a37f", enabled: !!key,
    async ask(prompt) {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({ model, messages: [{ role: "user", content: prompt }], temperature: 0.2 }),
      });
      if (!res.ok) throw new Error(`OpenAI ${res.status}: ${(await res.text()).slice(0, 200)}`);
      const data = await res.json();
      const text = data.choices?.[0]?.message?.content || "";
      return { text, sources: extractUrls(text) };
    },
  };
}

function buildPerplexity() {
  const key = process.env.PERPLEXITY_API_KEY;
  const model = process.env.PERPLEXITY_MODEL || "sonar";
  return {
    id: "perplexity", label: "Perplexity", color: "#8e5cff", enabled: !!key,
    async ask(prompt) {
      const res = await fetch("https://api.perplexity.ai/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({ model, messages: [{ role: "user", content: prompt }], temperature: 0.2 }),
      });
      if (!res.ok) throw new Error(`Perplexity ${res.status}: ${(await res.text()).slice(0, 200)}`);
      const data = await res.json();
      const text = data.choices?.[0]?.message?.content || "";
      const cited = data.citations || data.search_results?.map((s) => s.url) || [];
      return { text, sources: [...new Set([...cited, ...extractUrls(text)])] };
    },
  };
}

function buildGemini() {
  const key = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || "gemini-1.5-flash";
  return {
    id: "gemini", label: "Google Gemini", color: "#4285f4", enabled: !!key,
    async ask(prompt) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      });
      if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 200)}`);
      const data = await res.json();
      const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || "";
      return { text, sources: extractUrls(text) };
    },
  };
}

function buildAnthropic() {
  const key = process.env.ANTHROPIC_API_KEY;
  const model = process.env.ANTHROPIC_MODEL || "claude-3-5-haiku-latest";
  return {
    id: "anthropic", label: "Claude (Anthropic)", color: "#d97757", enabled: !!key,
    async ask(prompt) {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
        body: JSON.stringify({ model, max_tokens: 1024, messages: [{ role: "user", content: prompt }] }),
      });
      if (!res.ok) throw new Error(`Anthropic ${res.status}: ${(await res.text()).slice(0, 200)}`);
      const data = await res.json();
      const text = data.content?.map((b) => b.text || "").join("") || "";
      return { text, sources: extractUrls(text) };
    },
  };
}

export function extractUrls(text = "") {
  const re = /https?:\/\/[^\s)\]}>"']+/gi;
  const matches = text.match(re) || [];
  return [...new Set(matches.map((u) => u.replace(/[.,;]+$/, "")))];
}

export function getEnabledProviders() {
  return [buildOpenAI(), buildPerplexity(), buildGemini(), buildAnthropic()].filter((p) => p.enabled);
}
