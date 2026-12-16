import { z } from "zod"
import { DecimalValue } from "./money"

export const providers = ["openai", "anthropic", "google", "mistral", "deepseek", "groq"] as const
export const tasks = [
  "chat", "classificationExtraction", "summarisation", "codeGeneration", "ragQA", "agenticMultiStep",
] as const
export const qualityLevels = ["must stay frontier", "good enough is fine", "cheapest that works"] as const
export const minimumTier = {
  "must stay frontier": 3,
  "good enough is fine": 2,
  "cheapest that works": 1,
} as const

const text = z.string().trim().min(1)
const identifierPattern = /^[a-zA-Z0-9][a-zA-Z0-9._/-]{0,119}$/
const identifier = z.string().regex(identifierPattern)
export const modelKey = z.string().regex(new RegExp(
  "^(?:" + providers.join("|") + "):" + identifierPattern.source.slice(1),
))
const url = z.url({ protocol: /^https$/ })
const sources = z.array(url).min(1)
const schemaVersion = z.literal(1)
const count = z.int().positive()
export const tierSchema = z.union([z.literal(1), z.literal(2), z.literal(3)])

// Check the decimal representation before arithmetic. Number-based step validation
// can reject valid decimal input because of binary floating-point representation.
function boundedDecimal(maximum: number, places: number) {
  return z.number().min(0).max(maximum).refine((value) => {
    const [coefficient, exponent = "0"] = value.toString().split("e")
    return (coefficient.split(".")[1]?.length ?? 0) - Number(exponent) <= places
  }, "Use at most " + places + " decimal places")
}

const rate = boundedDecimal(1_000_000_000, 12).nullable()
const percentage = boundedDecimal(100, 6)
const tokens = boundedDecimal(10_000_000, 6)

export const modelSchema = z.strictObject({
  key: modelKey,
  provider: z.enum(providers),
  modelId: identifier,
  name: text,
  catalogueTier: z.enum(["flagship", "mid", "smallest"]),
  status: z.enum(["listed", "preview", "unavailable"]),
  contextTokens: count.nullable(),
  maxOutputTokens: count.nullable(),
  longDecodeMaxTokens: count.optional(),
  modelUrl: url,
  openWeight: z.boolean().optional(),
}).superRefine((model, ctx) => {
  if (model.key !== model.provider + ":" + model.modelId) {
    ctx.addIssue({ code: "custom", path: ["key"], message: "Key must match provider:modelId" })
  }
  if (model.contextTokens !== null && model.maxOutputTokens !== null &&
      model.maxOutputTokens > model.contextTokens) {
    ctx.addIssue({ code: "custom", path: ["maxOutputTokens"], message: "Output limit exceeds context" })
  }
  if (model.longDecodeMaxTokens !== undefined && model.maxOutputTokens !== null &&
      model.longDecodeMaxTokens < model.maxOutputTokens) {
    ctx.addIssue({ code: "custom", path: ["longDecodeMaxTokens"], message: "Long decode limit is below default output limit" })
  }
})

export const conditionSchema = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("default") }),
  z.strictObject({ type: z.literal("peak") }),
  z.strictObject({ type: z.literal("offPeak") }),
  z.strictObject({
    type: z.literal("inputTokens"),
    minExclusive: z.int().nonnegative().optional(),
    maxInclusive: z.int().nonnegative().optional(),
  }),
])

const ttl = z.string().regex(/^[1-9][0-9]{0,3}[mh]$/)
export const ratesSchema = z.strictObject({
  input: rate,
  output: rate,
  cacheRead: rate,
  cacheWrites: z.record(ttl, rate),
  storagePerMillionTokenHour: rate,
})
export const pricingBandSchema = z.strictObject({
  condition: conditionSchema,
  standard: ratesSchema,
  batch: ratesSchema.nullable(),
})
export const cacheSchema = z.strictObject({
  mode: z.enum(["implicit", "priced-write", "explicit-storage", "prefix-key", "unverified", "unsupported"]),
  minPrefixTokens: z.int().nonnegative().nullable(),
  blockTokens: count.nullable(),
  nonCacheableTailTokens: count.optional(),
  retention: text.nullable(),
})
export const pricingSchema = z.strictObject({
  key: modelKey,
  checkedAt: z.iso.date(),
  pricingUrl: url,
  sources,
  cache: cacheSchema,
  batchWindowHours: count.nullable(),
  batchCacheStacking: z.enum(["priced", "unverified", "unsupported"]),
  bands: z.array(pricingBandSchema).min(1),
})

export const taskEvidenceSchema = z.strictObject({
  tier: tierSchema.nullable(),
  basis: z.enum(["proxy", "provider guidance", "benchmark", "insufficient"]),
  reason: text,
  requiresValidation: z.boolean(),
}).superRefine((evidence, ctx) => {
  if ((evidence.tier === null) !== (evidence.basis === "insufficient") ||
      (["proxy", "insufficient"].includes(evidence.basis) && !evidence.requiresValidation)) {
    ctx.addIssue({ code: "custom", message: "Tier, evidence basis and validation requirement disagree" })
  }
})

export const qualitySchema = z.strictObject({
  key: modelKey,
  name: text,
  preview: z.boolean(),
  evidence: text,
  sources,
  tasks: z.record(z.enum(tasks), taskEvidenceSchema),
})

const utcTime = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/)
export const peakScheduleSchema = z.strictObject({
  timezone: z.literal("UTC"),
  days: text,
  intervalsEndExclusive: z.array(z.tuple([utcTime, utcTime])).min(1),
}).refine(({ intervalsEndExclusive }) =>
  [...intervalsEndExclusive].sort(([left], [right]) => left < right ? -1 : left === right ? 0 : 1)
    .every(([start, end], index, intervals) =>
      start < end && (index === 0 || intervals[index - 1][1] <= start)),
"Peak windows must be ordered pairs with no overlap")

export const modelDatasetSchema = z.strictObject({
  schemaVersion,
  asOf: z.iso.date(),
  models: z.array(modelSchema).min(1),
})
export const pricingDatasetSchema = z.strictObject({
  schemaVersion,
  asOf: z.iso.date(),
  currency: z.literal("USD"),
  tokensPerUnit: z.literal(1_000_000),
  deepseekPeak: peakScheduleSchema.optional(),
  prices: z.array(pricingSchema).min(1),
})
export const qualityDatasetSchema = z.strictObject({
  schemaVersion,
  asOf: z.iso.date(),
  taskLabels: z.record(z.enum(tasks), text),
  tiers: z.strictObject({ "1": z.literal("basic"), "2": z.literal("standard"), "3": z.literal("frontier") }),
  minimumTier: z.strictObject({
    "must stay frontier": z.literal(minimumTier["must stay frontier"]),
    "good enough is fine": z.literal(minimumTier["good enough is fine"]),
    "cheapest that works": z.literal(minimumTier["cheapest that works"]),
  }),
  policy: text,
  models: z.array(qualitySchema).min(1),
})

export const workloadSchema = z.strictObject({
  lineId: z.string().trim().min(1).max(100),
  provider: z.enum(providers),
  modelId: identifier,
  monthlyRequests: count.max(1_000_000_000_000),
  averageInputTokens: tokens,
  averageOutputTokens: tokens,
  task: z.enum(tasks),
  quality: z.enum(qualityLevels),
  repeatedPrefixPercent: percentage,
  delayTolerantPercent: percentage,
}).refine((line) => line.averageInputTokens > 0 || line.averageOutputTokens > 0,
  { path: ["averageInputTokens"], message: "Specify input or output tokens" })

export const workloadsSchema = z.array(workloadSchema).min(1).max(50).superRefine((lines, ctx) => {
  const seen = new Set<string>()
  for (const [index, line] of lines.entries()) {
    if (seen.has(line.lineId)) {
      ctx.addIssue({ code: "custom", path: [index, "lineId"], message: "Workload IDs must be unique" })
    }
    seen.add(line.lineId)
  }
})

const cacheUsageSchema = z.strictObject({
  hitPercent: percentage,
  writePercent: percentage.optional(),
  writeTtl: ttl.optional(),
  storageHoursPerRequest: boundedDecimal(8760, 6).positive().optional(),
}).refine(({ hitPercent, writePercent }) => new DecimalValue(hitPercent).plus(writePercent ?? 0).lte(100),
  "Cache hit and write percentages may total at most 100%")

export const assumptionsSchema = z.record(z.string().min(1).max(100), z.strictObject({
  routing: z.strictObject({
    easyPercent: percentage.refine((percent) => percent < 100, "Routing must retain some traffic on the current model"),
    confirmed: z.boolean(),
  }).optional(),
  deepSeekPeakPercent: percentage.optional(),
  validatedModelKeys: z.array(modelKey).max(100).optional(),
  cacheByModel: z.record(modelKey, z.strictObject({
    standard: cacheUsageSchema.optional(),
    batch: cacheUsageSchema.optional(),
  })).optional(),
}))

export type Model = z.infer<typeof modelSchema>
export type Pricing = z.infer<typeof pricingSchema>
export type PricingBand = z.infer<typeof pricingBandSchema>
export type Rates = z.infer<typeof ratesSchema>
export type Quality = z.infer<typeof qualitySchema>
export type Workload = z.infer<typeof workloadSchema>
export type Assumptions = z.infer<typeof assumptionsSchema>
export type LineAssumptions = Assumptions[string]
export type CacheUsage = z.infer<typeof cacheUsageSchema>

