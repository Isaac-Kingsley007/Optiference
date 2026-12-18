import { z } from "zod"
import { clientKey, createBudget } from "@/lib/intake-budget"
import { optimiseWorkloads } from "@/lib/engine"
import { productionCatalogue } from "@/lib/engine/production-catalogue"
import { assumptionsSchema, workloadsSchema } from "@/lib/engine/schemas"
import { deliverReport } from "@/lib/report-delivery"
import { publicSnapshot, reportIdSchema, spendBands } from "@/lib/public-report"
import { loadPublicReport, reportSql, savePublicReport } from "@/lib/report-store"

export const maxDuration = 30

const email = z.email().max(254).transform(value => value.toLowerCase())
const requestSchema = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("share"), workloads: workloadsSchema.max(12), assumptions: assumptionsSchema, publicConsent: z.literal(true) }),
  z.strictObject({ action: z.literal("email"), reportId: reportIdSchema, email, company: z.string().trim().max(100).optional(),
    role: z.string().trim().max(100).optional(), spendBand: z.enum(spendBands).optional() }),
  z.strictObject({ action: z.literal("interest"), reportId: reportIdSchema, email,
    kind: z.enum(["price-alert", "meterline-call"]), consent: z.literal(true) }),
])

const fail = (error: string, status: number) => Response.json({ error }, { status })

async function readBody(request: Request) {
  const maximum = 24_000
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") throw new Error("Content type")
  if (!request.body || Number(request.headers.get("content-length")) > maximum) throw new Error("Size")
  const reader = request.body.getReader()
  const decoder = new TextDecoder("utf-8", { fatal: true })
  let bytes = 0
  let body = ""
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      bytes += value.byteLength
      if (bytes > maximum) throw new Error("Size")
      body += decoder.decode(value, { stream: true })
    }
    return requestSchema.parse(JSON.parse(body + decoder.decode()))
  } finally { void reader.cancel().catch(() => {}) }
}

export async function POST(request: Request) {
  const { DATABASE_URL, INTAKE_IP_SECRET } = process.env
  if (!DATABASE_URL || !INTAKE_IP_SECRET || INTAKE_IP_SECRET.length < 32) return fail("Report services are unavailable.", 503)
  const client = clientKey(request, INTAKE_IP_SECRET)
  if (!client) return fail("Report services are unavailable from this connection.", 503)
  let body: z.infer<typeof requestSchema>
  try { body = await readBody(request) }
  catch { return fail("Check the form fields and try again.", 400) }

  try {
    const bucket = body.action === "share" ? "report-share:" : "report-contact:"
    if (!await createBudget(DATABASE_URL).allowIp(bucket + client)) return fail("Too many requests. Try again in up to five minutes.", 429)
    if (body.action === "share") {
      let snapshot
      try { snapshot = publicSnapshot(optimiseWorkloads(body.workloads, productionCatalogue, body.assumptions)) }
      catch { return fail("Check the workload details before sharing.", 400) }
      const id = await savePublicReport(snapshot)
      return Response.json({ id, path: "/reports/" + id }, { status: 201 })
    }

    const report = await loadPublicReport(body.reportId)
    if (report.status === "missing") return fail("This report could not be found.", 404)
    if (report.status === "unavailable") return fail("Report storage is unavailable. Try again shortly.", 503)
    if (body.action === "interest") {
      await reportSql()`
        INSERT INTO report_interests (report_id, email, kind)
        VALUES (${body.reportId}::uuid, ${body.email}, ${body.kind})
        ON CONFLICT DO NOTHING
      `
      return Response.json({ message: body.kind === "price-alert"
        ? "Your price-alert preference is saved. Automatic alerts are not active yet."
        : "Your call interest is saved. A meeting has not been booked." })
    }

    const delivery = await deliverReport(body.reportId, body.email, body.company, body.role, body.spendBand)
    if (delivery === "unconfigured") return fail("Your delivery request was saved. Email is not configured. You can still copy the report link.", 503)
    if (delivery === "unconfirmed") return fail("Your delivery request was saved, but email delivery could not be confirmed. You can still copy the report link.", 502)
    return Response.json({ message: delivery === "already-sent" ? "This report email was already submitted for delivery." : "Report email submitted for delivery." })
  } catch { return fail("Report services could not complete the request. Your estimate is still available.", 503) }
}
