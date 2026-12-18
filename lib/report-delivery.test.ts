import { afterEach, expect, it, vi } from "vitest"
import { deliverReport } from "./report-delivery"

const { sql } = vi.hoisted(() => ({ sql: vi.fn() }))
vi.mock("./report-store", () => ({ reportOrigin: () => "https://reports.example.test", reportSql: () => sql }))

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.resetAllMocks()
})

it("saves a lead and reports missing email configuration without sending", async () => {
  vi.stubEnv("RESEND_API_KEY", "")
  sql.mockResolvedValue([{ id: "lead" }])
  expect(await deliverReport(crypto.randomUUID(), "contact@example.test", undefined, undefined, undefined)).toBe("unconfigured")
  expect(sql).toHaveBeenCalledTimes(1)
})

it("uses the same provider idempotency key after an unconfirmed delivery", async () => {
  vi.stubEnv("RESEND_API_KEY", "test")
  vi.stubEnv("REPORT_FROM_EMAIL", "reports@example.test")
  const lead = { id: "lead", delivered_at: null }
  sql.mockResolvedValue([lead])
  const fetch = vi.fn().mockRejectedValueOnce(new Error("timeout")).mockResolvedValueOnce(Response.json({ id: "accepted" }))
  vi.stubGlobal("fetch", fetch)
  const args = [crypto.randomUUID(), "contact@example.test", undefined, undefined, undefined] as const
  expect(await deliverReport(...args)).toBe("unconfirmed")
  expect(await deliverReport(...args)).toBe("sent")
  expect(fetch).toHaveBeenCalledTimes(2)
  expect(fetch.mock.calls[0][1].headers["Idempotency-Key"]).toBe(fetch.mock.calls[1][1].headers["Idempotency-Key"])
  expect(JSON.parse(fetch.mock.calls[1][1].body).text).toContain("https://reports.example.test/reports/" + args[0])
  sql.mockResolvedValue([{ ...lead, delivered_at: "accepted" }])
  expect(await deliverReport(...args)).toBe("already-sent")
  expect(fetch).toHaveBeenCalledTimes(2)
})
