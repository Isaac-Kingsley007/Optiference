import { expect, it } from "vitest"
import { optimiseWorkloads } from "./engine"
import { regressionFixture, standardLine } from "./engine/fixtures"
import { publicReportSchema, publicSnapshot, reportIdSchema } from "./public-report"

const { catalogue, assumptions } = regressionFixture()

it("snapshots published amounts and only approved public fields", () => {
  const report = optimiseWorkloads([standardLine], catalogue, assumptions)
  const privateFields = { email: "example@private.invalid", company: "Private Company", prompt: "Private description", leadId: "private-id" }
  const snapshot = publicSnapshot({ ...report, ...privateFields,
    lines: report.lines.map(line => ({ ...line, workload: { ...line.workload, ...privateFields } })),
  })
  expect(snapshot).toMatchObject({ version: 1, monthlySavingsUsd: "1255", annualSavingsUsd: "15060",
    lines: [{ monthlyRequests: 100000, monthlySavingsUsd: "1255" }],
  })
  const serialized = JSON.stringify(snapshot)
  for (const value of Object.values(privateFields)) expect(serialized).not.toContain(value)
  expect(serialized).not.toMatch(/lineId|suppliedAssumptions/)
  expect(publicReportSchema.parse(JSON.parse(serialized))).toEqual(snapshot)
})

it("strips unknown fields at read time and rejects unsupported snapshots", () => {
  const snapshot = publicSnapshot(optimiseWorkloads([standardLine], catalogue, assumptions))
  const extra = { ...snapshot, email: "hidden", lines: snapshot.lines.map(line => ({ ...line, company: "hidden" })) }
  expect(publicReportSchema.parse(extra)).toEqual(snapshot)
  expect(publicReportSchema.safeParse({ ...snapshot, version: 2 }).success).toBe(false)
})

it("requires an unguessable report ID format", () => {
  expect(reportIdSchema.safeParse(crypto.randomUUID()).success).toBe(true)
  expect(reportIdSchema.safeParse("12345").success).toBe(false)
})
