import { NextResponse } from "next/server";
import { getUser, getUserPlan } from "@/lib/auth";
import { getSubscriptionByUser } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ user: null });

  const plan = await getUserPlan(user);
  let subscription = null;
  try {
    const sub = await getSubscriptionByUser(user.id);
    if (sub) {
      subscription = {
        status: sub.status,
        current_period_end: sub.current_period_end,
        customer_portal: sub.customer_portal || null,
      };
    }
  } catch {}

  return NextResponse.json({
    user: { email: user.email },
    plan: { id: plan.id, name: plan.name, price: plan.price },
    subscription,
  });
}
