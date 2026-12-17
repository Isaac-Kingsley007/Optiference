import { z } from "zod"
import { clientKey, confirmedCost, createBudget, intakeWindowMinutes } from "@/lib/intake-budget"
import { extractGemini, maxDescription, maxRequestBytes } from "@/lib/gemini-intake"

export const maxDuration = 30

const payload = z.strictObject({ description: z.string().trim().min(10).max(maxDescription) })
const manual = " Your edits are still available in the manual form."
const fail = (message: string, status: number) => Response.json({ error: message + manual }, { status })

async function readBody(request: Request) {
  if (!request.body || Number(request.headers.get("content-length")) > maxRequestBytes) throw new Error("Input size")
  const reader = request.body.getReader()
  const decoder = new TextDecoder("utf-8", { fatal: true })
  let content = ""
  let bytes = 0
  try {
    while (true) {
      const chunk = await reader.read()
      if (chunk.done) break
      bytes += chunk.value.length
      if (bytes > maxRequestBytes) throw new Error("Input size")
      content += decoder.decode(chunk.value, { stream: true })
    }
    return payload.parse(JSON.parse(content + decoder.decode()))
  } finally {
    void reader.cancel().catch(() => {})
  }
}

export async function POST(request: Request) {
  const { DATABASE_URL, GEMINI_API_KEY, INTAKE_IP_SECRET, GEMINI_PRICING_VALID_UNTIL } = process.env
  const pricingDate = z.iso.date().safeParse(GEMINI_PRICING_VALID_UNTIL)
  if (!DATABASE_URL || !GEMINI_API_KEY || !INTAKE_IP_SECRET || INTAKE_IP_SECRET.length < 32 ||
      !pricingDate.success || pricingDate.data < new Date().toISOString().slice(0, 10)) {
    return fail("AI intake is unavailable.", 503)
  }
  const client = clientKey(request, INTAKE_IP_SECRET)
  if (!client) return fail("AI intake is unavailable from this connection.", 503)

  let description: string
  try { ({ description } = await readBody(request)) }
  catch { return fail("Enter a description between 10 and 2,500 characters.", 400) }

  const id = crypto.randomUUID()
  const budget = createBudget(DATABASE_URL)
  try {
    if (!await budget.allowIp(client)) return fail("Too many AI requests. Try again within " + intakeWindowMinutes + " minutes.", 429)
    if (!await budget.reserve(id)) return fail("AI intake is paused for the daily budget or UTC reset.", 429)
  } catch(error) {console.log(error); return fail("AI intake cannot verify its spending limits.", 503) }

  try {
    const { extracted, usage } = await extractGemini(description, GEMINI_API_KEY)
    const cost = confirmedCost(usage)
    if (cost !== null) {
      try { await budget.reconcile(id, cost) }
      catch { /* Leave the reservation in place when accounting cannot be confirmed. */ }
    }
    return Response.json(extracted)
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      // Let local debugging retry failures without keeping an estimated charge.
      try { await budget.reconcile(id, 0) }
      catch { /* Keep the hold if Neon cannot release it. */ }
    }
    console.log(error)
    const timedOut = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")
    return fail(timedOut ? "AI intake timed out." : "AI intake could not read the description.", timedOut ? 504 : 502)
  }
}
