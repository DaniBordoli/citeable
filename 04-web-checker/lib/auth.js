import { createClient } from "@/lib/supabase/server";
import { getSubscriptionByUser } from "@/lib/db";
import { getPlan } from "@/lib/plans";

// Usuario actual (o null) leído de la sesión de Supabase.
export async function getUser() {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return null;
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    return data?.user || null;
  } catch {
    return null;
  }
}

// Plan efectivo del usuario: su suscripción activa, o "free".
export async function getUserPlan(user) {
  if (!user) return getPlan("free");
  try {
    const sub = await getSubscriptionByUser(user.id);
    if (sub && sub.status === "active") return getPlan(sub.plan);
  } catch {
    // ignorar; cae a free
  }
  return getPlan("free");
}
