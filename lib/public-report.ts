import { z } from "zod"
import type { OptimisationReport } from "./engine/results"

const usd = z.string().regex(/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/).nullable()
export const publicReportSchema = z.object({
  version: z.literal(1),
  pricingDate: z.iso.date(),
  currentMonthlyUsd: usd,
  optimisedMonthlyUsd: usd,
  monthlySavingsUsd: usd,
  annualSavingsUsd: usd,
  withMeterlineMonthlyUsd: usd,
  lines: z.array(z.object({
    model: z.string(), provider: z.string(), monthlyRequests: z.number(),
    averageInputTokens: z.number(), averageOutputTokens: z.number(),
    currentMonthlyUsd: usd, optimisedMonthlyUsd: usd, monthlySavingsUsd: usd,
    recommendation: z.string(),
  })).min(1).max(50),
})
export type PublicReport = z.infer<typeof publicReportSchema>

export function publicSnapshot(report: OptimisationReport): PublicReport {
  return {
    version: 1,
    pricingDate: report.catalogueVersions.pricing,
    currentMonthlyUsd: report.totals.currentMonthlyUsd,
    optimisedMonthlyUsd: report.totals.optimisedMonthlyUsd,
    monthlySavingsUsd: report.totals.monthlySavingsUsd,
    annualSavingsUsd: report.totals.annualSavingsUsd,
    withMeterlineMonthlyUsd: report.totals.withMeterlineMonthlyUsd,
    lines: report.lines.map(line => ({
      model: line.currentModel.name, provider: line.currentModel.provider,
      monthlyRequests: line.workload.monthlyRequests,
      averageInputTokens: line.workload.averageInputTokens,
      averageOutputTokens: line.workload.averageOutputTokens,
      currentMonthlyUsd: line.current?.monthlyUsd ?? null,
      optimisedMonthlyUsd: line.technical?.optimisedMonthlyUsd ?? null,
      monthlySavingsUsd: line.monthlySavingsUsd,
      recommendation: line.recommendation,
    })),
  }
}

export const reportIdSchema = z.uuidv4()
export const spendBands = ["Under $100", "$100–$999", "$1,000–$9,999", "$10,000 or more"] as const
export const formatUsd = (value: string | null) => value === null ? "Unavailable"
  : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(value))
