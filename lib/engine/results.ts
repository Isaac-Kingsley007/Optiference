import { z } from "zod"
import {
  assumptionsSchema, modelKey, modelSchema, peakScheduleSchema, pricingBandSchema,
  ratesSchema, taskEvidenceSchema, tierSchema, workloadSchema,
} from "./schemas"

const decimalString = z.string().regex(/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/)
const moneyRange = z.strictObject({ low: decimalString, high: decimalString })
const reason = z.string().min(1)
const warnings = z.array(reason)

export const expenditureSchema = z.strictObject({
  monthlyInputTokens: decimalString,
  monthlyOutputTokens: decimalString,
  monthlyInputUsd: decimalString,
  monthlyOutputUsd: decimalString,
  monthlyUsd: decimalString,
  annualUsd: decimalString,
  monthlyRangeUsd: moneyRange.nullable(),
  annualRangeUsd: moneyRange.nullable(),
})

export const segmentSchema = z.strictObject({
  modelKey,
  mode: z.enum(["standard", "cache", "batch", "batch-cache"]),
  condition: pricingBandSchema.shape.condition,
  requests: decimalString,
  monthlyInputUsd: decimalString,
  monthlyOutputUsd: decimalString,
  storageUsd: decimalString,
  monthlyUsd: decimalString,
  cache: z.strictObject({
    prefixTokens: decimalString,
    reads: decimalString,
    writes: decimalString,
    ordinaryMisses: decimalString,
    writeTtl: z.string().nullable(),
    retention: z.string().nullable(),
    storedPrefixHours: decimalString,
  }).nullable(),
  rates: ratesSchema,
  pricingUrl: z.string(),
  checkedAt: z.iso.date(),
  sources: z.array(z.string()),
})

export const scenarioSchema = z.strictObject({
  kind: z.enum(["keep", "switch", "route"]),
  modelKeys: z.array(modelKey).min(1),
  listMonthlyUsd: decimalString,
  cacheAllowedMonthlyUsd: decimalString,
  optimisedMonthlyUsd: decimalString,
  segments: z.array(segmentSchema).min(1),
  warnings,
})

export const alternativeSchema = z.strictObject({
  model: modelSchema,
  quality: taskEvidenceSchema,
  qualitySources: z.array(z.string()).min(1),
  qualityEvidence: reason,
  currentMonthlyUsd: decimalString.nullable(),
  estimatedMonthlySavingsUsd: decimalString.nullable(),
  reason,
  tradeOff: reason,
  scenario: scenarioSchema,
})

const savingsSchema = z.strictObject({
  switching: decimalString,
  caching: decimalString,
  batching: decimalString,
  routing: decimalString,
})

const meterlineSchema = z.strictObject({
  discountPercent: z.literal(20),
  eligibleListMonthlyUsd: decimalString,
  offerMonthlyUsd: decimalString,
  withoutOfferMonthlyUsd: decimalString,
  withOfferMonthlyUsd: decimalString,
  additionalMonthlySavingsUsd: decimalString,
  totalMonthlySavingsUsd: decimalString,
  applied: z.boolean(),
  comparedScenario: scenarioSchema,
})

const lineReportSchema = z.strictObject({
  workload: workloadSchema,
  currentModel: modelSchema,
  minimumQualityTier: tierSchema,
  status: z.enum(["ready", "unpriced", "quality-unresolved"]),
  current: expenditureSchema.nullable(),
  currentRateSegments: z.array(segmentSchema),
  technical: scenarioSchema.nullable(),
  monthlySavingsUsd: decimalString.nullable(),
  annualSavingsUsd: decimalString.nullable(),
  contributionsUsd: savingsSchema.nullable(),
  alternatives: z.array(alternativeSchema).max(3),
  cheapestListModelKey: modelKey.nullable(),
  exclusions: z.array(z.strictObject({
    modelKey,
    name: reason,
    status: z.enum(["ineligible", "provisional"]),
    reasons: warnings,
    quality: taskEvidenceSchema,
    qualitySources: z.array(z.string()),
    listEstimate: expenditureSchema.nullable(),
  })),
  routingComparison: z.strictObject({
    easyPercent: z.number(),
    confirmed: z.boolean(),
    scenario: scenarioSchema,
  }).nullable(),
  meterline: meterlineSchema.nullable(),
  recommendation: reason,
  rationale: reason,
  warnings,
})

export const reportSchema = z.strictObject({
  currency: z.literal("USD"),
  policyVersion: z.literal(1),
  catalogueVersions: z.strictObject({
    models: z.iso.date(),
    pricing: z.iso.date(),
    quality: z.iso.date(),
    schema: z.literal(1),
  }),
  assumptions: z.array(reason),
  suppliedAssumptions: assumptionsSchema,
  deepSeekPeakSchedule: peakScheduleSchema.nullable(),
  catalogueWarnings: warnings,
  lines: z.array(lineReportSchema).min(1),
  totals: z.strictObject({
    currentMonthlyUsd: decimalString.nullable(),
    currentAnnualUsd: decimalString.nullable(),
    currentMonthlyRangeUsd: moneyRange.nullable(),
    optimisedMonthlyUsd: decimalString.nullable(),
    optimisedAnnualUsd: decimalString.nullable(),
    monthlySavingsUsd: decimalString.nullable(),
    annualSavingsUsd: decimalString.nullable(),
    savingsPercent: decimalString.nullable(),
    contributionsUsd: savingsSchema.nullable(),
    withMeterlineMonthlyUsd: decimalString.nullable(),
    meterlineAdditionalMonthlySavingsUsd: decimalString.nullable(),
    totalMonthlySavingsWithMeterlineUsd: decimalString.nullable(),
  }),
})

export type Expenditure = z.infer<typeof expenditureSchema>
export type Segment = z.infer<typeof segmentSchema>
export type Scenario = z.infer<typeof scenarioSchema>
export type Alternative = z.infer<typeof alternativeSchema>
export type LineReport = z.infer<typeof lineReportSchema>
export type Contributions = z.infer<typeof savingsSchema>
export type OptimisationReport = z.infer<typeof reportSchema>

