import type { CatalogueEntry } from "./catalogue"
import { DecimalValue, fraction, one, perMillion, serial, sum, zero, type Value } from "./money"
import type { Expenditure, Segment } from "./results"
import type { CacheUsage, LineAssumptions, PricingBand, Rates, Workload } from "./schemas"

export type BandMix = { band: PricingBand; share: Value }[]
type Pool = { monthly: Value; segments: Segment[]; warnings: string[] }

type CacheProjection = {
  prefix: Value
  reads: Value
  writes: Value
  storedHours: Value
  ttl: string | null
  retention: string | null
}

export function priceMix(entry: CatalogueEntry, line: Workload, assumptions: LineAssumptions) {
  const { bands } = entry.pricing
  const peak = bands.find(({ condition }) => condition.type === "peak")
  const offPeak = bands.find(({ condition }) => condition.type === "offPeak")
  if (peak && offPeak) {
    const share = assumptions.deepSeekPeakPercent === undefined
      ? null : fraction(assumptions.deepSeekPeakPercent)
    if (share === null) return { known: null, endpoints: [[{ band: offPeak, share: one }], [{ band: peak, share: one }]] }
    const weighted = [{ band: peak, share }, { band: offPeak, share: one.minus(share) }]
    return { known: weighted.filter(({ share }) => share.gt(0)), endpoints: [] }
  }

  const band = bands.find(({ condition }) => condition.type === "default" ||
    (condition.type === "inputTokens" &&
      (condition.minExclusive === undefined || line.averageInputTokens > condition.minExclusive) &&
      (condition.maxInclusive === undefined || line.averageInputTokens <= condition.maxInclusive)))
  return { known: band ? [{ band, share: one }] : null, endpoints: [] }
}

function usableRates(rates: Rates | null, line: Workload): rates is Rates {
  return rates !== null && (line.averageInputTokens === 0 || rates.input !== null) &&
    (line.averageOutputTokens === 0 || rates.output !== null)
}

function pricePool(
  entry: CatalogueEntry, line: Workload, mix: BandMix, requests: Value,
  service: "standard" | "batch", cache?: CacheProjection,
): Pool | null {
  const segments: Segment[] = []
  let monthly = zero
  const { checkedAt, pricingUrl, sources } = entry.pricing

  for (const { band, share } of mix) {
    const rates = band[service]
    if (!usableRates(rates, line)) return null
    const calls = requests.mul(share)
    const reads = cache ? cache.reads.mul(share) : zero
    const writes = cache ? cache.writes.mul(share) : zero
    const ordinaryMisses = calls.minus(reads).minus(writes)
    const prefix = cache?.prefix ?? zero
    const ordinaryTokens = calls.mul(line.averageInputTokens).minus(reads.plus(writes).mul(prefix))
    const readRate = rates.cacheRead
    const writeRate = cache?.ttl ? rates.cacheWrites[cache.ttl] : null
    const storageRate = rates.storagePerMillionTokenHour
    const storedHours = cache ? cache.storedHours.mul(share) : zero
    if ((cache && readRate === null) || (!writes.isZero() && writeRate == null) ||
        (!storedHours.isZero() && storageRate === null)) return null
    const input = (rates.input === null ? zero : perMillion(ordinaryTokens, rates.input))
      .plus(readRate === null ? zero : perMillion(reads.mul(prefix), readRate))
      .plus(writeRate == null ? zero : perMillion(writes.mul(prefix), writeRate))
    const output = rates.output === null ? zero : perMillion(calls.mul(line.averageOutputTokens), rates.output)
    const storage = storageRate === null ? zero : perMillion(storedHours.mul(prefix), storageRate)
    const total = input.plus(output).plus(storage)
    monthly = monthly.plus(total)
    segments.push({
      modelKey: entry.model.key,
      mode: service === "standard" ? (cache ? "cache" : "standard") : (cache ? "batch-cache" : "batch"),
      condition: band.condition, requests: serial(calls),
      monthlyInputUsd: serial(input), monthlyOutputUsd: serial(output), storageUsd: serial(storage),
      monthlyUsd: serial(total), rates, pricingUrl, checkedAt, sources,
      cache: cache ? {
        prefixTokens: serial(prefix), reads: serial(reads), writes: serial(writes),
        ordinaryMisses: serial(ordinaryMisses), writeTtl: cache.ttl,
        retention: cache.retention, storedPrefixHours: serial(storedHours),
      } : null,
    })
  }
  return { monthly, segments, warnings: [] }
}

export function currentPrice(entry: CatalogueEntry, line: Workload, assumptions: LineAssumptions) {
  const { known, endpoints } = priceMix(entry, line, assumptions)
  const requests = new DecimalValue(line.monthlyRequests)
  const priced = (mix: BandMix) => pricePool(entry, line, mix, requests, "standard")
  const range = endpoints.flatMap((mix) => {
    const pool = priced(mix)
    return pool ? [{ mix, pool }] : []
  })
  const [lower, upper] = range.length === endpoints.length
    ? range.sort((left, right) => left.pool.monthly.cmp(right.pool.monthly)) : []
  const pool = known ? priced(known) : lower?.pool
  if (!pool) return { pool: null, mix: null, expenditure: null }
  const expenditure: Expenditure = {
    monthlyInputTokens: serial(requests.mul(line.averageInputTokens)),
    monthlyOutputTokens: serial(requests.mul(line.averageOutputTokens)),
    monthlyInputUsd: serial(sum(pool.segments.map((segment) => new DecimalValue(segment.monthlyInputUsd)))),
    monthlyOutputUsd: serial(sum(pool.segments.map((segment) => new DecimalValue(segment.monthlyOutputUsd)))),
    monthlyUsd: serial(pool.monthly), annualUsd: serial(pool.monthly.mul(12)),
    monthlyRangeUsd: lower && upper ? { low: serial(lower.pool.monthly), high: serial(upper.pool.monthly) } : null,
    annualRangeUsd: lower && upper ? {
      low: serial(lower.pool.monthly.mul(12)), high: serial(upper.pool.monthly.mul(12)),
    } : null,
  }
  return { pool, mix: known ?? lower?.mix ?? null, expenditure }
}

function cacheProjection(
  entry: CatalogueEntry, line: Workload, mix: BandMix, requests: Value,
  service: "standard" | "batch", usage: CacheUsage | undefined,
): CacheProjection | string | null {
  if (!usage || usage.hitPercent === 0 || line.repeatedPrefixPercent === 0) return null
  const { cache, batchCacheStacking } = entry.pricing
  if (service === "batch" && batchCacheStacking !== "priced") return "Combined cache and batch pricing is unverified."
  if (cache.mode === "unverified" || cache.mode === "unsupported") return "Cache pricing is unavailable."
  if (cache.minPrefixTokens === null) return "Cache prefix minimum is unverified."

  const block = cache.blockTokens ?? 1
  const input = new DecimalValue(line.averageInputTokens)
  const repeated = input.mul(fraction(line.repeatedPrefixPercent)).div(block).floor().mul(block)
  if (repeated.lt(cache.minPrefixTokens)) return "Repeated prefix is below the cache minimum."
  const prefix = DecimalValue.min(repeated, input.minus(cache.nonCacheableTailTokens ?? 0)).div(block).floor().mul(block)
  if (prefix.lte(0)) return "No repeated tokens remain eligible for cache billing."
  if (requests.lte(1)) return null

  const ttl = cache.mode === "priced-write" ? usage.writeTtl ?? null : null
  if (cache.mode === "priced-write" && (!ttl || !usage.writePercent)) {
    return "A priced cache needs a supported write TTL and projected write share."
  }
  const writes = ttl ? DecimalValue.max(one, requests.mul(fraction(usage.writePercent ?? 0))) : zero
  const reads = DecimalValue.min(requests.mul(fraction(usage.hitPercent)), requests.minus(DecimalValue.max(writes, one)))
  if (reads.lte(0)) return null

  const storedHours = cache.mode === "explicit-storage" ? requests.mul(usage.storageHoursPerRequest ?? 0) : zero
  if (cache.mode === "explicit-storage" && storedHours.isZero()) {
    return "Explicit cache needs projected storage hours accounting for expiry and recreation."
  }

  for (const { band } of mix) {
    const rates = band[service]
    if (!rates || rates.cacheRead === null || (ttl && rates.cacheWrites[ttl] == null) ||
        (!storedHours.isZero() && rates.storagePerMillionTokenHour === null)) {
      return "Cache read, write or storage tariff is unverified for this pricing band."
    }
  }
  return { prefix, reads, writes, storedHours, ttl, retention: cache.retention }
}

export function priceAllocation(
  entry: CatalogueEntry, line: Workload, assumptions: LineAssumptions, mix: BandMix,
  requests: Value, lowerBoundOnly = false,
) {
  const base = pricePool(entry, line, mix, requests, "standard")
  if (!base) throw new Error("Allocation requires known standard prices")
  const reuse = assumptions.cacheByModel?.[entry.model.key]

  function cheapestPool(plain: Pool, volume: Value, service: "standard" | "batch") {
    const projection = cacheProjection(entry, line, mix, volume, service, reuse?.[service])
    if (typeof projection === "string") return { ...plain, warnings: [projection] }
    const cached = projection && pricePool(entry, line, mix, volume, service, projection)
    return cached && cached.monthly.lt(plain.monthly) ? cached : plain
  }

  if (lowerBoundOnly) return { base, cacheAllowed: base, optimised: base }
  const cacheAllowed = cheapestPool(base, requests, "standard")
  if (line.delayTolerantPercent === 0) return { base, cacheAllowed, optimised: cacheAllowed }

  const window = entry.pricing.batchWindowHours
  const delayed = requests.mul(fraction(line.delayTolerantPercent))
  const batch = window !== null && window <= 24 ? pricePool(entry, line, mix, delayed, "batch") : null
  if (!batch) {
    const warning = window === null && mix.some(({ band }) => band.batch !== null)
      ? "Batch completion within 24 hours is unverified." : "No priced batch mode within 24 hours is available."
    return { base, cacheAllowed, optimised: { ...cacheAllowed, warnings: [...cacheAllowed.warnings, warning] } }
  }
  const immediate = requests.minus(delayed)
  const immediatePool = immediate.isZero() ? null : pricePool(entry, line, mix, immediate, "standard")
  const pools = [cheapestPool(batch, delayed, "batch")]
  if (immediatePool) pools.unshift(cheapestPool(immediatePool, immediate, "standard"))
  const split = {
    monthly: sum(pools.map((pool) => pool.monthly)),
    segments: pools.flatMap((pool) => pool.segments),
    warnings: pools.flatMap((pool) => pool.warnings),
  }
  return { base, cacheAllowed, optimised: split.monthly.lt(cacheAllowed.monthly) ? split : cacheAllowed }
}

export type Allocation = ReturnType<typeof priceAllocation>

