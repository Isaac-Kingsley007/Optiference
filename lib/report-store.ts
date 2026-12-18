import { neon } from "@neondatabase/serverless"
import { publicReportSchema, reportIdSchema, type PublicReport } from "./public-report"

export function reportSql() {
  if (!process.env.DATABASE_URL) throw new Error("Report storage unavailable")
  return neon(process.env.DATABASE_URL, { fetchOptions: { signal: AbortSignal.timeout(4500) } })
}

export async function loadPublicReport(id: string) {
  if (!reportIdSchema.safeParse(id).success) return { status: "missing" } as const
  try {
    const rows = await reportSql()`SELECT snapshot FROM saved_reports WHERE id = ${id}::uuid`
    if (!rows.length) return { status: "missing" } as const
    return { status: "ready", report: publicReportSchema.parse(rows[0].snapshot) } as const
  } catch { return { status: "unavailable" } as const }
}

export async function savePublicReport(snapshot: PublicReport) {
  const id = crypto.randomUUID()
  await reportSql()`INSERT INTO saved_reports (id, snapshot) VALUES (${id}::uuid, ${JSON.stringify(snapshot)}::jsonb)`
  return id
}

export function reportOrigin() {
  const candidate = process.env.REPORT_SITE_URL || (process.env.VERCEL_URL ? "https://" + process.env.VERCEL_URL : undefined)
  if (!candidate) return process.env.NODE_ENV === "development" ? "http://localhost:3000" : null
  try {
    const url = new URL(candidate)
    if (url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname))) return null
    if (url.username || url.password) return null
    return url.origin
  } catch { return null }
}
