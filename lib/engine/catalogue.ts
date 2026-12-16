import { z } from "zod"
import {
  modelDatasetSchema, pricingDatasetSchema, qualityDatasetSchema,
  type Model, type Pricing, type Quality,
} from "./schemas"

const datasetsSchema = z.strictObject({
  models: modelDatasetSchema,
  pricing: pricingDatasetSchema,
  quality: qualityDatasetSchema,
}).superRefine(({ models, pricing, quality }, ctx) => {
  const modelKeys = new Set(models.models.map(({ key }) => key))
  const prices = new Map(pricing.prices.map((record) => [record.key, record]))
  const tiers = new Map(quality.models.map((record) => [record.key, record]))
  const issue = (path: (string | number)[], message: string) => ctx.addIssue({ code: "custom", path, message })

  if (modelKeys.size !== models.models.length) issue(["models"], "Duplicate model key")
  if (prices.size !== pricing.prices.length) issue(["pricing"], "Duplicate pricing key")
  if (tiers.size !== quality.models.length) issue(["quality"], "Duplicate quality key")

  for (const [index, model] of models.models.entries()) {
    const price = prices.get(model.key)
    const tier = tiers.get(model.key)
    const path = ["models", "models", index]
    if (!price) issue(path, "Missing pricing record for " + model.key)
    if (!tier) issue(path, "Missing quality record for " + model.key)
    if (tier && (tier.name !== model.name || tier.preview !== (model.status === "preview"))) {
      issue(path, "Model name or preview flag differs from the quality record")
    }
  }

  for (const [index, price] of pricing.prices.entries()) {
    const path = ["pricing", "prices", index]
    if (!modelKeys.has(price.key)) issue(path, "Orphan pricing record for " + price.key)
    if (price.checkedAt > pricing.asOf) issue(path, "Rate check date is newer than the pricing snapshot")
    if (!price.sources.includes(price.pricingUrl)) issue(path, "Pricing URL must appear among the price sources")

    const conditions = price.bands.map(({ condition }) => condition)
    const thresholds = conditions.filter((condition) => condition.type === "inputTokens")
      .sort((left, right) => (left.minExclusive ?? -1) - (right.minExclusive ?? -1))
    const isFlat = conditions.length === 1 && conditions[0].type === "default"
    const isTimed = conditions.length === 2 && conditions.some(({ type }) => type === "peak") &&
      conditions.some(({ type }) => type === "offPeak")
    const hasContinuousThresholds = thresholds.length >= 2 && thresholds.length === conditions.length &&
      thresholds[0].minExclusive === undefined &&
      thresholds[thresholds.length - 1].maxInclusive === undefined &&
      thresholds.every((condition, position) => {
        if (position === 0) return condition.maxInclusive !== undefined
        const previousMax = thresholds[position - 1].maxInclusive
        return previousMax !== undefined && condition.minExclusive === previousMax &&
          (condition.maxInclusive === undefined || condition.maxInclusive > previousMax)
      })
    if (!isFlat && !isTimed && !hasContinuousThresholds) issue(path, "Pricing bands overlap, mix rules or leave gaps")
    if (isTimed && (!price.key.startsWith("deepseek:") || !pricing.deepseekPeak)) {
      issue(path, "Time-based pricing requires the DeepSeek peak schedule")
    }
    if (price.batchWindowHours !== null && !price.bands.some(({ batch }) => batch !== null)) {
      issue(path, "Batch window has no batch rates")
    }

    for (const [bandIndex, band] of price.bands.entries()) {
      const bandPath = [...path, "bands", bandIndex]
      if (price.batchCacheStacking === "priced" && (!band.batch || band.batch.cacheRead === null)) {
        issue(bandPath, "Documented batch/cache stacking requires combined rates")
      }
      if (price.batchCacheStacking !== "priced" && band.batch &&
          (band.batch.cacheRead !== null || Object.keys(band.batch.cacheWrites).length > 0 ||
            band.batch.storagePerMillionTokenHour !== null)) {
        issue(bandPath, "Combined cache rates require explicit stacking support")
      }
      for (const rates of [band.standard, band.batch].filter((item) => item !== null)) {
        const writes = Object.keys(rates.cacheWrites)
        if (price.cache.mode !== "priced-write" && writes.length > 0) {
          issue(bandPath, "Write tariff requires priced-write caching mode")
        }
        if (writes.some((ttl) => !price.cache.retention?.split(" or ").includes(ttl))) {
          issue(bandPath, "Write TTL is absent from the documented retention choices")
        }
        if ((price.cache.mode === "unsupported" || price.cache.mode === "unverified") &&
            (rates.cacheRead !== null || rates.storagePerMillionTokenHour !== null)) {
          issue(bandPath, "Unavailable caching cannot have active rates")
        }
        if (price.cache.mode !== "explicit-storage" &&
            (rates.storagePerMillionTokenHour ?? 0) > 0) {
          issue(bandPath, "Positive storage tariff requires explicit-storage caching mode")
        }
      }
    }
  }

  for (const [index, tier] of quality.models.entries()) {
    if (!modelKeys.has(tier.key)) issue(["quality", "models", index], "Orphan quality record for " + tier.key)
  }
})

export type CatalogueEntry = { model: Model; pricing: Pricing; quality: Quality }
type ValidatedDatasets = z.infer<typeof datasetsSchema>
export type Catalogue = {
  entries: ReadonlyMap<string, CatalogueEntry>
  versions: { models: string; pricing: string; quality: string; schema: 1 }
  peakSchedule: ValidatedDatasets["pricing"]["deepseekPeak"]
  warnings: readonly string[]
}

export function validateCatalogue(input: unknown): Catalogue {
  const { models, pricing, quality } = datasetsSchema.parse(input)
  const prices = new Map(pricing.prices.map((record) => [record.key, record]))
  const tiers = new Map(quality.models.map((record) => [record.key, record]))
  const entries = new Map<string, CatalogueEntry>()
  const warnings: string[] = []

  for (const model of models.models) {
    const price = prices.get(model.key)
    const tier = tiers.get(model.key)
    if (!price || !tier) throw new Error("Unjoined catalogue record: " + model.key)
    entries.set(model.key, { model, pricing: price, quality: tier })
    if (model.maxOutputTokens === null || model.contextTokens === null) {
      warnings.push(model.key + " has an unverified request limit.")
    }
    if (price.bands.some(({ standard }) => standard.input === null || standard.output === null)) {
      warnings.push(model.key + " has incomplete standard pricing.")
    }
    if (price.cache.mode !== "unsupported" && price.cache.mode !== "unverified" &&
        price.cache.minPrefixTokens === null) {
      warnings.push(model.key + " has an unverified cache prefix minimum.")
    }
    if (price.batchWindowHours === null && price.bands.some(({ batch }) => batch !== null)) {
      warnings.push(model.key + " has batch prices without a verified completion window.")
    }
  }

  if (models.models.some(({ provider }) => provider === "deepseek") &&
      !models.models.some(({ provider, catalogueTier }) => provider === "deepseek" && catalogueTier === "mid")) {
    warnings.push("DeepSeek has no distinct mid-tier endpoint in this catalogue.")
  }
  return {
    entries,
    versions: { models: models.asOf, pricing: pricing.asOf, quality: quality.asOf, schema: 1 },
    peakSchedule: pricing.deepseekPeak,
    warnings: warnings.sort(),
  }
}

