import { validateCatalogue } from "./catalogue"
import { minimumTier, tasks, type Assumptions, type Model, type Pricing, type Quality, type Rates, type Workload } from "./schemas"

const source = "https://example.com/synthetic-engine-fixture"
const date = "2026-12-16"

export function rates(input: number | null, output: number | null, options: Partial<Rates> = {}): Rates {
  return { input, output, cacheRead: null, cacheWrites: {}, storagePerMillionTokenHour: null, ...options }
}

export function fixtureRecord(
  id: string, cost: Rates, tier: 1 | 2 | 3 | null, size: Model["catalogueTier"] = "mid",
  provider: Model["provider"] = "openai",
) {
  const model: Model = {
    key: provider + ":" + id, provider, modelId: id, name: "Model " + id.toUpperCase(),
    catalogueTier: size, status: "listed", contextTokens: 1_000_000,
    maxOutputTokens: 100_000, modelUrl: source,
  }
  const pricing: Pricing = {
    key: model.key, checkedAt: date, pricingUrl: source, sources: [source],
    cache: { mode: "unsupported", minPrefixTokens: null, blockTokens: null, retention: null },
    batchWindowHours: null, batchCacheStacking: "unverified",
    bands: [{ condition: { type: "default" }, standard: cost, batch: null }],
  }
  const quality: Quality = {
    key: model.key, name: model.name, preview: false, evidence: "Synthetic fixture",
    sources: [source],
    tasks: {
      chat: placement(), classificationExtraction: placement(), summarisation: placement(),
      codeGeneration: placement(), ragQA: placement(), agenticMultiStep: placement(),
    },
  }

  function placement() {
    return {
      tier, basis: tier === null ? "insufficient" as const : "benchmark" as const,
      reason: "Synthetic task placement", requiresValidation: tier === null,
    }
  }
  return { model, pricing, quality }
}

export function fixtureData(records: ReturnType<typeof fixtureRecord>[]) {
  const version = { schemaVersion: 1 as const, asOf: date }
  return {
    models: { ...version, models: records.map(({ model }) => model) },
    pricing: {
      ...version, currency: "USD" as const, tokensPerUnit: 1_000_000 as const,
      deepseekPeak: { timezone: "UTC" as const, days: "Mon-Fri, excluding holidays", intervalsEndExclusive: [["01:00", "04:00"]] },
      prices: records.map(({ pricing }) => pricing),
    },
    quality: {
      ...version, policy: "Synthetic fixtures only",
      taskLabels: Object.fromEntries(tasks.map((task) => [task, task])),
      tiers: { "1": "basic", "2": "standard", "3": "frontier" },
      minimumTier,
      models: records.map(({ quality }) => quality),
    },
  }
}

export const standardLine: Workload = {
  lineId: "summary", provider: "openai", modelId: "a", monthlyRequests: 100_000,
  averageInputTokens: 1000, averageOutputTokens: 200,
  task: "summarisation", quality: "good enough is fine",
  repeatedPrefixPercent: 40, delayTolerantPercent: 50,
}

export function regressionFixture() {
  const a = fixtureRecord("a", rates(10, 30), 3, "flagship")
  const b = fixtureRecord("b", rates(3, 10, { cacheRead: 1 }), 2)
  b.pricing.cache = { mode: "implicit", minPrefixTokens: 0, blockTokens: null, retention: "Synthetic retention" }
  b.pricing.batchWindowHours = 24
  b.pricing.bands[0].batch = rates(1.5, 5)
  const c = fixtureRecord("c", rates(1, 5), 1, "smallest")
  const assumptions: Assumptions = {
    summary: { routing: { confirmed: false, easyPercent: 0 }, cacheByModel: { "openai:b": { standard: { hitPercent: 75 } } } },
  }
  return { catalogue: validateCatalogue(fixtureData([a, b, c])), assumptions }
}

