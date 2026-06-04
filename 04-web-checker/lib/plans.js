// Definición de planes y límites. Una sola fuente de verdad para pricing + gating.

export const PLANS = {
  free: {
    id: "free",
    name: "Free",
    price: 0,
    promptCount: 5,
    checksPerWindow: 5,        // por hora (anónimo / sin pagar)
    models: 2,                 // máximo de modelos
    weeklyReport: false,
    competitors: 3,
    blurb: "Probá tu visibilidad. Sin tarjeta.",
  },
  starter: {
    id: "starter",
    name: "Starter",
    price: 19,
    promptCount: 25,
    checksPerWindow: 50,
    models: 2,
    weeklyReport: true,
    competitors: 5,
    blurb: "Para el founder solo, 1 marca.",
  },
  pro: {
    id: "pro",
    name: "Pro",
    price: 49,
    promptCount: 100,
    checksPerWindow: 500,
    models: 4,
    weeklyReport: true,
    competitors: 8,
    blurb: "Para la startup en crecimiento. Todos los modelos.",
  },
  agency: {
    id: "agency",
    name: "Agency",
    price: 149,
    promptCount: 100,
    checksPerWindow: 2000,
    models: 4,
    weeklyReport: true,
    competitors: 8,
    multiBrand: true,
    blurb: "Varias marcas y reportes white-label.",
  },
};

export const PLAN_ORDER = ["free", "starter", "pro", "agency"];

export function getPlan(planId) {
  return PLANS[planId] || PLANS.free;
}

// URL de checkout de LemonSqueezy por plan (se setean por env, NEXT_PUBLIC para el cliente).
export function checkoutUrl(planId) {
  const map = {
    starter: process.env.NEXT_PUBLIC_LS_CHECKOUT_STARTER,
    pro: process.env.NEXT_PUBLIC_LS_CHECKOUT_PRO,
    agency: process.env.NEXT_PUBLIC_LS_CHECKOUT_AGENCY,
  };
  return map[planId] || null;
}
