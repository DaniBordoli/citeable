// Atribución first-touch: de dónde vino el usuario la primera vez. Se guarda en el navegador.
const KEY = "cit_attr";

export function captureAttribution() {
  if (typeof window === "undefined") return;
  try {
    if (localStorage.getItem(KEY)) return; // ya capturado (first-touch)
    const p = new URLSearchParams(window.location.search);
    let referring_domain = null;
    try { referring_domain = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : null; } catch {}
    const attr = {
      referrer: document.referrer || null,
      referring_domain,
      utm_source: p.get("utm_source") || null,
      utm_medium: p.get("utm_medium") || null,
      utm_campaign: p.get("utm_campaign") || null,
      landing_path: window.location.pathname,
      first_seen: new Date().toISOString(),
    };
    localStorage.setItem(KEY, JSON.stringify(attr));
  } catch {}
}

export function getAttribution() {
  if (typeof window === "undefined") return {};
  try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; }
}
