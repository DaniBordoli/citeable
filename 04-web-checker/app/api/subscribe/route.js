import { NextResponse } from "next/server";
import { saveLead, isValidEmail } from "@/lib/leads";

export const runtime = "nodejs";

// Captura de email "suelta" (landing, waitlist, etc.).
export async function POST(req) {
  try {
    const { email, source } = await req.json();
    if (!isValidEmail(email)) {
      return NextResponse.json({ error: "Email inválido." }, { status: 400 });
    }
    const result = await saveLead(email, { source: source || "landing" });
    return NextResponse.json({ ok: result.saved, ...result });
  } catch (err) {
    return NextResponse.json({ error: String(err.message || err) }, { status: 500 });
  }
}
