import { reportOrigin, reportSql } from "./report-store"
import type { spendBands } from "./public-report"

export async function deliverReport(id: string, email: string, company: string | undefined, role: string | undefined, band: typeof spendBands[number] | undefined) {
  const sql = reportSql()
  const [lead] = await sql`
    INSERT INTO report_leads (id, report_id, email, company, role, spend_band)
    VALUES (${crypto.randomUUID()}::uuid, ${id}::uuid, ${email}, ${company ?? null}, ${role ?? null}, ${band ?? null})
    ON CONFLICT (report_id, email) DO UPDATE SET company = EXCLUDED.company, role = EXCLUDED.role, spend_band = EXCLUDED.spend_band
    RETURNING id, delivered_at
  `
  if (lead.delivered_at) return "already-sent"
  const origin = reportOrigin()
  const { RESEND_API_KEY, REPORT_FROM_EMAIL } = process.env
  if (!origin || !RESEND_API_KEY || !REPORT_FROM_EMAIL) return "unconfigured"

  const attempts = await sql`
    UPDATE report_leads SET delivery_started_at = COALESCE(delivery_started_at, now())
    WHERE id = ${lead.id}::uuid AND (delivery_started_at IS NULL OR delivery_started_at > now() - interval '23 hours')
    RETURNING id
  `
  if (!attempts.length) return "unconfirmed"
  try {
    const result = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + RESEND_API_KEY, "Content-Type": "application/json", "Idempotency-Key": "report-" + lead.id },
      redirect: "error",
      signal: AbortSignal.timeout(7000),
      body: JSON.stringify({ from: REPORT_FROM_EMAIL, to: [email], subject: "Your Optiference report",
        text: "Your Optiference report is available at " + origin + "/reports/" + id + "\nAnyone with this link can view its public workload details." }),
    })
    if (!result.ok) return "unconfirmed"
    await reportSql()`UPDATE report_leads SET delivered_at = now() WHERE id = ${lead.id}::uuid`
    return "sent"
  } catch { return "unconfirmed" }
}
