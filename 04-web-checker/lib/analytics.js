import posthog from "posthog-js";

let ready = false;

// Inicializa PostHog en el cliente (no-op si no hay key).
export function initPosthog() {
  if (ready || typeof window === "undefined") return;
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return;
  posthog.init(key, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
    capture_pageview: true,
    person_profiles: "identified_only",
  });
  ready = true;
}

// Eventos del funnel — seguros aunque PostHog no esté configurado.
export function track(event, props) {
  try { if (ready) posthog.capture(event, props); } catch {}
}

export function identify(id, props) {
  try { if (ready) posthog.identify(id, props); } catch {}
}
