import { describe, expect, it } from "vitest"
import { calculateCurrentExpenditure, optimiseWorkloads, reportSchema, validateCatalogue } from "./index"
import { DecimalValue, sum } from "./money"
import { fixtureData, fixtureRecord, rates, regressionFixture, standardLine } from "./fixtures"
import { productionCatalogue } from "./production-catalogue"
import type { LineAssumptions, Workload } from "./schemas"

const line = (changes: Partial<Workload> = {}) => ({ ...standardLine, ...changes })
const noBatch = { delayTolerantPercent: 0 }
const catalogueOf = (...records: Parameters<typeof fixtureData>[0]) => validateCatalogue(fixtureData(records))
const base = () => fixtureRecord("a", rates(10, 30), 3, "flagship")
const current = (records: Parameters<typeof fixtureData>[0], changes: Partial<Workload> = {}, assumptions: LineAssumptions = {}) =>
  optimiseWorkloads([line(changes)], catalogueOf(...records), { summary: assumptions })
const runLine = (records: Parameters<typeof fixtureData>[0], changes: Partial<Workload> = {}, assumptions: LineAssumptions = {}) =>
  current(records, changes, assumptions).lines[0]

describe("cost engine", () => {
  it("reproduces the worked fixture and attributes only incremental savings", () => {
    const { catalogue, assumptions } = regressionFixture()
    const report = optimiseWorkloads([standardLine], catalogue, assumptions)
    const [item] = report.lines
    expect(reportSchema.parse(JSON.parse(JSON.stringify(report)))).toEqual(report)
    expect(item.current).toMatchObject({
      monthlyInputTokens: "100000000", monthlyOutputTokens: "20000000",
      monthlyInputUsd: "1000", monthlyOutputUsd: "600", monthlyUsd: "1600", annualUsd: "19200",
    })
    expect(report.totals).toMatchObject({
      currentMonthlyUsd: "1600", optimisedMonthlyUsd: "345", monthlySavingsUsd: "1255", annualSavingsUsd: "15060",
      contributionsUsd: { switching: "1100", caching: "60", batching: "95", routing: "0" },
      withMeterlineMonthlyUsd: "345", meterlineAdditionalMonthlySavingsUsd: "0",
    })
    expect(item.technical).toMatchObject({
      listMonthlyUsd: "500", cacheAllowedMonthlyUsd: "440", optimisedMonthlyUsd: "345", kind: "switch",
    })
    expect(item.technical?.segments.map(({ mode, monthlyUsd }) => [mode, monthlyUsd]))
      .toEqual([["cache", "220"], ["batch", "125"]])
    expect(item.exclusions).toEqual([expect.objectContaining({ modelKey: "openai:c", status: "ineligible" })])
    expect(item.meterline).toMatchObject({ offerMonthlyUsd: "400", applied: false })
  })

  it("captures the actual regression input and report excerpt as JSON", async () => {
    const { catalogue, assumptions } = regressionFixture()
    const report = optimiseWorkloads([standardLine], catalogue, assumptions)
    const [item] = report.lines
    const output = {
      totals: report.totals,
      recommendation: item.recommendation,
      stagesUsd: {
        list: item.technical?.listMonthlyUsd,
        cacheAllowed: item.technical?.cacheAllowedMonthlyUsd,
        optimised: item.technical?.optimisedMonthlyUsd,
      },
      segments: item.technical?.segments.map(({ mode, requests, monthlyUsd }) => ({ mode, requests, monthlyUsd })),
      excluded: item.exclusions.map(({ name, reasons }) => ({ name, reasons })),
      meterlineOfferMonthlyUsd: item.meterline?.offerMonthlyUsd,
    }
    await expect(JSON.stringify({ input: { workloads: [standardLine], assumptions }, output }, null, 2) + "\n")
      .toMatchFileSnapshot("../../docs/engine-example.json")
  })

  it("requires frontier quality and keeps an already efficient eligible model", () => {
    const { catalogue, assumptions } = regressionFixture()
    const [item] = optimiseWorkloads([line({ quality: "must stay frontier" })], catalogue, assumptions).lines
    expect(item.technical?.kind).toBe("keep")
    expect(item.monthlySavingsUsd).toBe("0")
    expect(item.alternatives).toHaveLength(1)
    expect(item.exclusions.map(({ modelKey }) => modelKey)).toEqual(["openai:b", "openai:c"])
  })

  it("reports a quality-driven upgrade as a negative saving and suppresses unresolved combined savings", () => {
    const low = fixtureRecord("a", rates(1, 1), 1)
    const high = fixtureRecord("b", rates(2, 2), 3)
    const upgrade = runLine([low, high], { quality: "must stay frontier" })
    expect(upgrade.monthlySavingsUsd).toBe("-120")
    expect(upgrade.contributionsUsd?.switching).toBe("-120")

    const report = optimiseWorkloads(
      [line({ quality: "must stay frontier" }), line({ lineId: "independent", quality: "cheapest that works" })],
      catalogueOf(low),
    )
    expect(report.lines[0]).toMatchObject({ status: "quality-unresolved", technical: null })
    expect(report.lines[1].status).toBe("ready")
    expect(report.totals).toMatchObject({ currentMonthlyUsd: "240", monthlySavingsUsd: null, contributionsUsd: null })
  })

  it("returns an unpriced line and suppresses aggregate amounts when required baseline rates are unknown", () => {
    const unavailable = fixtureRecord("a", rates(null, 5), 3)
    const priced = fixtureRecord("b", rates(1, 1), 2)
    const report = optimiseWorkloads([line(), line({ lineId: "priced", modelId: "b" })], catalogueOf(unavailable, priced))
    expect(report.lines[0]).toMatchObject({ status: "unpriced", current: null, technical: null })
    expect(report.lines[1].current?.monthlyUsd).toBe("120")
    expect(report.totals.currentMonthlyUsd).toBeNull()
    expect(report.totals.optimisedMonthlyUsd).toBeNull()
  })

  it("prices the entire request above a threshold, preserves decimals and calculates annual expenditure", () => {
    const a = base()
    a.pricing.bands = [
      { condition: { type: "inputTokens", maxInclusive: 1000 }, standard: rates(0.1, 0.3), batch: null },
      { condition: { type: "inputTokens", minExclusive: 1000 }, standard: rates(0.2, 0.45), batch: null },
    ]
    const catalogue = catalogueOf(a)
    expect(calculateCurrentExpenditure(line({ monthlyRequests: 1 }), catalogue).expenditure?.monthlyUsd).toBe("0.00016")
    const above = calculateCurrentExpenditure(line({ monthlyRequests: 1, averageInputTokens: 1000.1 }), catalogue)
    expect(above.expenditure).toMatchObject({ monthlyUsd: "0.00029002", annualUsd: "0.00348024" })
    expect(above.segments[0].condition).toEqual({ type: "inputTokens", minExclusive: 1000 })
  })

  it("weights peak traffic, reports unknown timing as a range and withholds unknown-timing replacements", () => {
    const timed = fixtureRecord("timed", rates(4, 8), 3, "flagship", "deepseek")
    timed.pricing.bands = [
      { condition: { type: "peak" }, standard: rates(4, 8), batch: null },
      { condition: { type: "offPeak" }, standard: rates(2, 4), batch: null },
    ]
    const input = { provider: "deepseek" as const, modelId: "timed" }
    const flat = fixtureRecord("a", rates(2.2, 4), 2)
    const weighted = runLine([timed], input, { deepSeekPeakPercent: 25 })
    expect(weighted.current?.monthlyUsd).toBe("350")
    expect(weighted.currentRateSegments.map(({ requests }) => requests)).toEqual(["25000", "75000"])
    expect(runLine([timed], input, { deepSeekPeakPercent: 100 }).current?.monthlyUsd).toBe("560")
    const unknown = runLine([timed, flat], input)
    expect(unknown.current?.monthlyRangeUsd).toEqual({ low: "280", high: "560" })
    expect(unknown.technical?.kind).toBe("keep")
    expect(unknown.monthlySavingsUsd).toBe("0")
    expect(runLine([timed, flat]).exclusions[0]).toMatchObject({ modelKey: "deepseek:timed", status: "provisional" })
  })

  it("blocks insufficient evidence, provisional matches, preview endpoints and over-limit models", () => {
    const proxy = fixtureRecord("proxy", rates(1, 1), 2)
    proxy.quality.tasks.summarisation = { tier: 2, basis: "proxy", reason: "Indirect evidence", requiresValidation: true }
    const preview = fixtureRecord("preview", rates(3, 1), 2)
    preview.model.status = "preview"
    preview.quality.preview = true
    const tooLong = fixtureRecord("length", rates(1, 1), 2)
    tooLong.model.contextTokens = 1100
    tooLong.model.maxOutputTokens = 100
    const unknown = fixtureRecord("unknown", rates(0, 0), null)
    const records = [base(), proxy, preview, tooLong, unknown]
    expect(runLine(records).technical?.kind).toBe("keep")
    expect(runLine(records).exclusions.map(({ modelKey, status }) => [modelKey, status])).toEqual([
      ["openai:length", "ineligible"], ["openai:preview", "provisional"],
      ["openai:proxy", "provisional"], ["openai:unknown", "ineligible"],
    ])
    expect(runLine(records, {}, { validatedModelKeys: ["openai:proxy"] }).technical?.modelKeys).toEqual(["openai:proxy"])
    expect(runLine(records, {}, { validatedModelKeys: ["openai:preview"] }).technical?.modelKeys).toEqual(["openai:preview"])
  })

  it("keeps a weighted route distinct from a full replacement and requires confirmation for primary routing", () => {
    const { catalogue } = regressionFixture()
    const [illustrative] = optimiseWorkloads([line(noBatch)], catalogue).lines
    expect(illustrative.routingComparison).toMatchObject({
      easyPercent: 25, confirmed: false, scenario: { kind: "route", listMonthlyUsd: "1325" },
    })
    const [confirmed] = optimiseWorkloads([line(noBatch)], catalogue, { summary: { routing: { confirmed: true, easyPercent: 25 } } }).lines
    expect(confirmed.routingComparison?.scenario.segments.map(({ requests }) => requests)).toEqual(["75000", "25000"])
    expect(confirmed.technical?.kind).toBe("switch")
    expect(confirmed.contributionsUsd).toMatchObject({ switching: "1100", routing: "0" })
  })

  it("accounts for cache writes, provider blocks and the minimum prefix", () => {
    const a = fixtureRecord("a", rates(10, 30, { cacheRead: 1, cacheWrites: { "5m": 15 } }), 3)
    a.pricing.cache = { mode: "priced-write", minPrefixTokens: 128, blockTokens: 64, retention: "5m" }
    const cacheByModel = { "openai:a": { standard: { hitPercent: 75, writePercent: 25, writeTtl: "5m" } } }
    expect(runLine([a], { ...noBatch, repeatedPrefixPercent: 12.7 }, { cacheByModel }).monthlySavingsUsd).toBe("0")
    const atMinimum = runLine([a], { ...noBatch, repeatedPrefixPercent: 12.8 }, { cacheByModel })
    expect(atMinimum.contributionsUsd?.caching).toBe("70.4")
    expect(atMinimum.technical?.segments[0].cache).toMatchObject({ prefixTokens: "128", reads: "75000", writes: "25000", writeTtl: "5m" })
    expect(runLine([a], { ...noBatch, repeatedPrefixPercent: 15 }, { cacheByModel }).monthlySavingsUsd).toBe("70.4")
    expect(runLine([a], { ...noBatch, repeatedPrefixPercent: 19.2 }, { cacheByModel }).monthlySavingsUsd).toBe("105.6")
    const costly = { "openai:a": { standard: { hitPercent: 5, writePercent: 95, writeTtl: "5m" } } }
    expect(runLine([a], noBatch, { cacheByModel: costly }).monthlySavingsUsd).toBe("0")
    expect(runLine([a], noBatch, { cacheByModel: { "openai:a": { standard: { hitPercent: 0 } } } }).monthlySavingsUsd).toBe("0")
  })

  it("prices the documented Gemini 4 trailing window as ordinary input", () => {
    const carbonOnly = {
      ...productionCatalogue,
      entries: new Map([...productionCatalogue.entries].filter(([key]) => key === "google:gemini-4-carbon")),
    }
    const retained = optimiseWorkloads([line({
      provider: "google", modelId: "gemini-4-carbon", averageInputTokens: 5000,
      averageOutputTokens: 0, repeatedPrefixPercent: 90, delayTolerantPercent: 0,
      task: "codeGeneration", quality: "must stay frontier",
    })], carbonOnly, { summary: { cacheByModel: { "google:gemini-4-carbon": { standard: { hitPercent: 50 } } } } }).lines[0]
    expect(retained.technical?.segments[0].cache?.prefixTokens).toBe("2950")
    expect(retained.monthlySavingsUsd).toBe("560.5")
    expect(retained.technical?.optimisedMonthlyUsd).toBe("1439.5")
  })

  it("charges explicit storage and never assumes an already warm pool", () => {
    const a = fixtureRecord("a", rates(10, 30, { cacheRead: 1, storagePerMillionTokenHour: 2 }), 3)
    a.pricing.cache = { mode: "explicit-storage", minPrefixTokens: 1, blockTokens: null, retention: "User-set TTL" }
    const cacheByModel = { "openai:a": { standard: { hitPercent: 100, storageHoursPerRequest: 0.1 } } }
    const priced = runLine([a], { ...noBatch, monthlyRequests: 10 }, { cacheByModel })
    expect(priced.technical?.segments[0].cache).toMatchObject({ reads: "9", ordinaryMisses: "1", storedPrefixHours: "1" })
    expect(priced.technical?.segments[0].storageUsd).toBe("0.0008")
    expect(priced.contributionsUsd?.caching).toBe("0.0316")
    expect(runLine([a], noBatch, { cacheByModel: { "openai:a": { standard: { hitPercent: 100 } } } }).monthlySavingsUsd).toBe("0")
    a.pricing.bands[0].standard.storagePerMillionTokenHour = null
    expect(runLine([a], noBatch, { cacheByModel }).monthlySavingsUsd).toBe("0")
  })

  it("splits only delay-tolerant traffic and applies batch with cache only when jointly priced", () => {
    const a = fixtureRecord("a", rates(10, 30, { cacheRead: 1 }), 3)
    a.pricing.cache = { mode: "implicit", minPrefixTokens: 1, blockTokens: null, retention: "Best effort" }
    a.pricing.batchWindowHours = 24
    a.pricing.batchCacheStacking = "priced"
    a.pricing.bands[0].batch = rates(5, 15, { cacheRead: 0.5 })
    const cacheByModel = { "openai:a": { standard: { hitPercent: 75 }, batch: { hitPercent: 75 } } }
    const half = runLine([a], {}, { cacheByModel })
    expect(half.technical?.segments.map(({ mode, requests }) => [mode, requests]))
      .toEqual([["cache", "50000"], ["batch-cache", "50000"]])
    expect(half.technical?.optimisedMonthlyUsd).toBe("997.5")
    expect(runLine([a], { delayTolerantPercent: 100 }, { cacheByModel }).technical?.optimisedMonthlyUsd).toBe("665")
    expect(runLine([a], noBatch, { cacheByModel }).technical?.optimisedMonthlyUsd).toBe("1330")
    a.pricing.batchWindowHours = 48
    expect(runLine([a], {}, { cacheByModel }).technical?.optimisedMonthlyUsd).toBe("1330")
  })

  it("applies Meterline separately, comparing its whole-line list offer to the technical plan", () => {
    const a = fixtureRecord("a", rates(10, 0, { cacheRead: 0 }), 3)
    a.pricing.cache = { mode: "implicit", minPrefixTokens: 1, blockTokens: null, retention: "Best effort" }
    const cacheByModel = { "openai:a": { standard: { hitPercent: 50 } } }
    const cheaperOffer = runLine([a], { ...noBatch, repeatedPrefixPercent: 20 }, { cacheByModel })
    expect(cheaperOffer.meterline).toMatchObject({
      eligibleListMonthlyUsd: "1000", withoutOfferMonthlyUsd: "900", offerMonthlyUsd: "800",
      withOfferMonthlyUsd: "800", additionalMonthlySavingsUsd: "100", applied: true,
    })
    const betterTechnicalPrice = runLine([a], { ...noBatch, repeatedPrefixPercent: 52 }, { cacheByModel })
    expect(betterTechnicalPrice.meterline).toMatchObject({ withoutOfferMonthlyUsd: "740", offerMonthlyUsd: "800", applied: false })
  })

  it("can select a different allocation for the hypothetical capacity offer", () => {
    const a = fixtureRecord("a", rates(1, 0), 3)
    const b = fixtureRecord("b", rates(1.05, 0, { cacheRead: 0 }), 3)
    b.pricing.cache = { mode: "implicit", minPrefixTokens: 1, blockTokens: null, retention: "Best effort" }
    const report = runLine([a, b], { ...noBatch, repeatedPrefixPercent: 30 }, {
      cacheByModel: { "openai:b": { standard: { hitPercent: 50 } } },
    })
    expect(report.technical?.modelKeys).toEqual(["openai:b"])
    expect(report.monthlySavingsUsd).toBe("10.75")
    expect(report.meterline).toMatchObject({
      comparedScenario: { modelKeys: ["openai:a"] }, withOfferMonthlyUsd: "80", additionalMonthlySavingsUsd: "9.25",
    })
  })

  it("handles a verified zero-cost baseline without dividing by zero", () => {
    const report = current([fixtureRecord("a", rates(0, 0), 3)])
    expect(report.totals).toMatchObject({ currentMonthlyUsd: "0", monthlySavingsUsd: "0", savingsPercent: null })
  })

  it("conserves traffic and reconciles exact monthly totals over independent workloads", () => {
    const { catalogue, assumptions } = regressionFixture()
    const inputs = [standardLine, line({ lineId: "second", monthlyRequests: 7, averageInputTokens: 22.239999 })]
    const report = optimiseWorkloads(inputs, catalogue, assumptions)
    expect(report.totals.currentMonthlyUsd).toBe("1600.04355679993")
    const { contributionsUsd, currentMonthlyUsd, optimisedMonthlyUsd } = report.totals
    expect(sum(Object.values(contributionsUsd!).map((value) => new DecimalValue(value))).toFixed())
      .toBe(new DecimalValue(currentMonthlyUsd!).minus(optimisedMonthlyUsd!).toFixed())
    for (const result of report.lines) {
      expect(sum(result.technical!.segments.map(({ requests }) => new DecimalValue(requests))).toFixed())
        .toBe(String(result.workload.monthlyRequests))
    }
  })

  it("breaks equal-cost ties predictably, does not mutate inputs and keeps serialized snapshots stable", () => {
    const a = base()
    const b = fixtureRecord("b", rates(1, 1), 2)
    const c = fixtureRecord("c", rates(1, 1), 2)
    const input = Object.freeze(line())
    const catalogue = catalogueOf(a, c, b)
    const results = optimiseWorkloads([input], catalogue)
    const snapshot: unknown = JSON.parse(JSON.stringify(results))
    expect(results.lines[0].technical?.modelKeys).toEqual(["openai:b"])
    expect(optimiseWorkloads([input], catalogueOf(b, a, c))).toEqual(results)
    b.pricing.bands[0].standard.input = 50
    expect(optimiseWorkloads([input], catalogueOf(a, b, c)).lines[0].technical?.modelKeys).toEqual(["openai:c"])
    expect(reportSchema.parse(snapshot)).toEqual(results)
    results.lines[0].technical!.segments[0].rates.input = 99
    expect(optimiseWorkloads([input], catalogue)).toEqual(snapshot)
  })
})

describe("validation", () => {
  it("rejects invalid workloads, duplicate line IDs, unknown models and bad assumption references", () => {
    const { catalogue } = regressionFixture()
    for (const invalid of [
      line({ repeatedPrefixPercent: 101 }), line({ delayTolerantPercent: -1 }), line({ averageInputTokens: Infinity }),
      line({ averageInputTokens: 0, averageOutputTokens: 0 }), line({ monthlyRequests: 1.5 }),
      line({ monthlyRequests: 0 }), line({ modelId: "missing" }), line({ provider: "groq" }),
    ]) expect(() => optimiseWorkloads([invalid], catalogue)).toThrow()
    expect(() => optimiseWorkloads([line(), line()], catalogue)).toThrow(/unique/)
    expect(() => optimiseWorkloads([line()], catalogue, { typo: {} })).toThrow(/unknown workload/)
    expect(() => optimiseWorkloads([line()], catalogue, { summary: { validatedModelKeys: ["openai:missing"] } })).toThrow(/unknown model/)
    expect(() => optimiseWorkloads([line()], catalogue, { summary: { routing: { confirmed: true, easyPercent: 100 } } })).toThrow(/retain/)
  })

  it("withholds the current model from recommendations when its evidence is only provisional", () => {
    const a = base()
    a.quality.tasks.summarisation = { tier: 3, basis: "proxy", reason: "Indirect evidence", requiresValidation: true }
    const provisional = runLine([a])
    expect(provisional).toMatchObject({
      status: "quality-unresolved", current: { monthlyUsd: "1600" }, technical: null, contributionsUsd: null,
    })
    expect(runLine([a], {}, { validatedModelKeys: ["openai:a"] }).technical?.kind).toBe("keep")
  })
})

