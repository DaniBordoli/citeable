// Envío de emails vía Resend (https://resend.com). Sin SDK: solo fetch.
// Si no hay RESEND_API_KEY, no-op (loguea) para no romper en local.

export function emailConfigured() {
  return !!process.env.RESEND_API_KEY;
}

export async function sendEmail({ to, subject, html }) {
  if (!emailConfigured()) {
    console.log(`[email] (no-op, sin RESEND_API_KEY) → ${to}: ${subject}`);
    return { sent: false, reason: "not-configured" };
  }
  const from = process.env.EMAIL_FROM || "Citeable <onboarding@resend.dev>";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
    },
    body: JSON.stringify({ from, to, subject, html }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return { sent: true };
}
