import type { Catalogue, CatalogueEntry } from "./catalogue"
import { DecimalValue, fraction, one, serial, sum, type Value } from "./money"
import { currentPrice, priceAllocation, type Allocation, type BandMix } from "./pricing"
import { reportSchema, segmentSchema, type Alternative, type Contributions, type LineReport, type OptimisationReport, type Scenario } from "./results"
import { assumptionsSchema, minimumTier, workloadsSchema, type LineAssumptions, type Workload } from "./schemas"

export { validateCatalogue, type Catalogue } from "./catalogue"
export { assumptionsSchema, workloadSchema, workloadsSchema } from "./schemas"
export { reportSchema, type OptimisationReport } from "./results"
export type { Assumptions, Workload } from "./schemas"

const discount = 0.8
const defaultEasyPercent = 25
const sizeRank = { smallest: 1, mid: 2, flagship: 3 }
const compareKeys = (left: string, right: string) => left < right ? -1 : left === right ? 0 : 1

const reportAssumptions = [
  "USD list-price estimates for text tokens. Taxes, tools, retries beyond the entered traffic, subscriptions and existing negotiated discounts are outside the estimate.",
  "Token averages and delay shares are held constant when comparing models and traffic splits. Actual tokenisation, reasoning usage and output length can vary.",
  "Price thresholds use the average input length per request and reprice the entire request. Supply separate lines when requests span different length bands.",
  "Time bands use the supplied DeepSeek peak share across all traffic pools. Without it, the current cost shows a range and savings use its lower bound. Time-priced replacements need a traffic mix.",
  "Cache estimates use supplied hit, write and storage projections for each service pool, reflecting retention and expiry. Each pool starts cold. Batch and immediate traffic use separate cache pools.",
  "Routing assumes existing application rules can identify easy requests without added cost. A 25% illustrative split keeps 75% on the current model while a smaller endpoint is tested.",
  "Meterline assumes 20% off eligible whole-line list prices, with no minimum, fees or stacked discounts. Every feasible allocation is eligible in this hypothetical comparison.",
  "Savings credit follows the winning allocation at list price, then caching, then the incremental effect of allowing batch. Batch can displace cache on overlapping traffic.",
]

function keyFor(line: Workload) {
  return line.provider + ":" + line.modelId
}

function parseRequest(input: unknown, catalogue: Catalogue, assumptions: unknown) {
  const lines = workloadsSchema.superRefine((workloads, ctx) => {
    for (const [index, line] of workloads.entries()) {
      if (!catalogue.entries.has(keyFor(line))) {
        ctx.addIssue({ code: "custom", path: [index, "modelId"], message: "Unknown provider and model combination" })
      }
    }
  }).parse(input)

  const lineIds = new Set(lines.map(({ lineId }) => lineId))
  const supplied = assumptionsSchema.superRefine((options, ctx) => {
    for (const [lineId, config] of Object.entries(options)) {
      if (!lineIds.has(lineId)) {
        ctx.addIssue({ code: "custom", path: [lineId], message: "Assumptions reference an unknown workload" })
      }
      for (const key of [...(config.validatedModelKeys ?? []), ...Object.keys(config.cacheByModel ?? {})]) {
        if (!catalogue.entries.has(key)) {
          ctx.addIssue({ code: "custom", path: [lineId], message: "Assumptions reference an unknown model: " + key })
        }
      }
    }
  }).parse(assumptions)
  return { lines, supplied }
}

function entryFor(line: Workload, catalogue: Catalogue) {
  const entry = catalogue.entries.get(keyFor(line))
  if (!entry) throw new Error("Validated workload is missing from the catalogue")
  return entry
}

export function calculateCurrentExpenditure(input: unknown, catalogue: Catalogue, assumptions: unknown = {}) {
  const { lines: [line], supplied } = parseRequest([input], catalogue, assumptions)
  const current = currentPrice(entryFor(line, catalogue), line, supplied[line.lineId] ?? {})
  const warnings = !current.expenditure ? ["The current list price could not be established."]
    : current.expenditure.monthlyRangeUsd ? ["DeepSeek peak traffic share is required for a single estimate."] : []
  return { expenditure: current.expenditure, segments: (current.pool?.segments ?? []).map((segment) => segmentSchema.parse(segment)), warnings }
}

type Candidate = {
  entry: CatalogueEntry
  mix: BandMix
  list: Value
  tier: number
  lowerBoundOnly: boolean
}

type PricedScenario = {
  scenario: Scenario
  list: Value
  cacheAllowed: Value
  optimised: Value
  changes: number
  tier: number
  key: string
}

function makeScenario(
  kind: Scenario["kind"], groups: { candidate: Candidate; allocation: Allocation }[],
): PricedScenario {
  const list = sum(groups.map(({ allocation }) => allocation.base.monthly))
  const cacheAllowed = sum(groups.map(({ allocation }) => allocation.cacheAllowed.monthly))
  const optimised = sum(groups.map(({ allocation }) => allocation.optimised.monthly))
  const modelKeys = groups.map(({ candidate }) => candidate.entry.model.key)
  const segments = groups.flatMap(({ allocation }) => allocation.optimised.segments)
  return {
    list, cacheAllowed, optimised,
    changes: Number(kind !== "keep") +
      Number(segments.some(({ cache }) => cache !== null)) +
      Number(segments.some(({ mode }) => mode === "batch" || mode === "batch-cache")),
    tier: Math.min(...groups.map(({ candidate }) => candidate.tier)),
    key: modelKeys.join("|"),
    scenario: {
      kind, modelKeys, segments,
      listMonthlyUsd: serial(list), cacheAllowedMonthlyUsd: serial(cacheAllowed),
      optimisedMonthlyUsd: serial(optimised),
      warnings: [...new Set(groups.flatMap(({ candidate, allocation }) =>
        allocation.optimised.warnings.map((warning) => candidate.entry.model.name + ": " + warning)))],
    },
  }
}

function compareScenarios(left: PricedScenario, right: PricedScenario) {
  return left.optimised.cmp(right.optimised) || left.changes - right.changes ||
    right.tier - left.tier || compareKeys(left.key, right.key)
}

function compareList(left: PricedScenario, right: PricedScenario) {
  return left.list.cmp(right.list) || Number(left.scenario.kind !== "keep") -
    Number(right.scenario.kind !== "keep") || right.tier - left.tier || compareKeys(left.key, right.key)
}

function makeAlternative(
  candidate: Candidate, priced: PricedScenario, line: Workload, baseline: Value | undefined,
): Alternative {
  const { model, quality } = candidate.entry
  const keep = priced.scenario.kind === "keep"
  return {
    model, quality: quality.tasks[line.task], qualitySources: quality.sources,
    qualityEvidence: quality.evidence,
    currentMonthlyUsd: baseline ? serial(baseline) : null,
    estimatedMonthlySavingsUsd: baseline ? serial(baseline.minus(priced.optimised)) : null,
    reason: keep ? "Retains the current model and meets the selected task tier."
      : "Meets the selected task tier and fits the workload's token limits.",
    tradeOff: keep ? "Keeps the existing endpoint. Any cache or batch change still needs operational testing."
      : "Replay representative inputs before switching. Model behaviour, latency and token usage can differ.",
    scenario: priced.scenario,
  }
}

function contributions(baseline: Value, winner: PricedScenario): Contributions {
  const kind = winner.scenario.kind
  return {
    switching: kind === "switch" ? serial(baseline.minus(winner.list)) : "0",
    caching: serial(winner.list.minus(winner.cacheAllowed)),
    batching: serial(winner.cacheAllowed.minus(winner.optimised)),
    routing: kind === "route" ? serial(baseline.minus(winner.list)) : "0",
  }
}

function meterlineComparison(scenarios: PricedScenario[], winner: PricedScenario, baseline: Value) {
  const offerPlan = [...scenarios].sort(compareList)[0]
  const price = offerPlan.list.mul(discount)
  const applies = price.lt(winner.optimised)
  const withOffer = applies ? price : winner.optimised
  return {
    discountPercent: 20 as const,
    eligibleListMonthlyUsd: serial(offerPlan.list),
    offerMonthlyUsd: serial(price),
    withoutOfferMonthlyUsd: serial(winner.optimised),
    withOfferMonthlyUsd: serial(withOffer),
    additionalMonthlySavingsUsd: serial(winner.optimised.minus(withOffer)),
    totalMonthlySavingsUsd: serial(baseline.minus(withOffer)),
    applied: applies,
    comparedScenario: offerPlan.scenario,
  }
}

function limits(entry: CatalogueEntry, line: Workload) {
  const { maxOutputTokens, contextTokens } = entry.model
  const contextUsed = new DecimalValue(line.averageInputTokens).plus(line.averageOutputTokens)
  if (contextTokens !== null && contextUsed.gt(contextTokens)) return "Combined input and output exceed the context limit."
  if (maxOutputTokens !== null && line.averageOutputTokens > maxOutputTokens) return "Output exceeds the default output limit."
  return null
}

function nearLimit(entry: CatalogueEntry, line: Workload) {
  const { maxOutputTokens, contextTokens } = entry.model
  const contextUsed = new DecimalValue(line.averageInputTokens).plus(line.averageOutputTokens)
  return (contextTokens !== null && contextUsed.gte(new DecimalValue(contextTokens).mul(0.9))) ||
    (maxOutputTokens !== null && new DecimalValue(line.averageOutputTokens).gte(new DecimalValue(maxOutputTokens).mul(0.9)))
}

function optimiseLine(line: Workload, catalogue: Catalogue, assumptions: LineAssumptions): LineReport {
  const requests = new DecimalValue(line.monthlyRequests)
  const currentEntry = entryFor(line, catalogue)
  const current = currentPrice(currentEntry, line, assumptions)
  const minimum = minimumTier[line.quality]
  const warnings: string[] = []
  const eligible: Candidate[] = []
  const exclusions: LineReport["exclusions"] = []
  const currentKey = currentEntry.model.key

  for (const entry of [...catalogue.entries.values()].sort((a, b) => compareKeys(a.model.key, b.model.key))) {
    const { model, quality } = entry
    const isCurrent = model.key === currentKey
    const evidence = quality.tasks[line.task]
    const hard: string[] = []
    const provisional: string[] = []
    const limitExceeded = limits(entry, line)
    if (limitExceeded) hard.push(limitExceeded)
    if (model.status === "unavailable") hard.push("The endpoint is unavailable.")
    if (evidence.tier === null) hard.push("There is insufficient evidence for this task.")
    else if (evidence.tier < minimum) hard.push("The task tier is below the selected requirement.")
    if (model.contextTokens === null || (model.maxOutputTokens === null && line.averageOutputTokens > 0)) {
      provisional.push("An applicable endpoint token limit is unverified.")
    }
    if ((model.status === "preview" || evidence.requiresValidation) &&
        !assumptions.validatedModelKeys?.includes(model.key)) {
      provisional.push("Requires workload validation for this task or preview endpoint.")
    }
    const estimate = isCurrent ? current : currentPrice(entry, line, assumptions)
    if (!estimate.pool || !estimate.mix) hard.push("Required list pricing is unknown.")
    if (!isCurrent && estimate.expenditure?.monthlyRangeUsd) {
      provisional.push("A DeepSeek peak traffic share is required to rank this model.")
    }
    if (hard.length || provisional.length) {
      exclusions.push({
        modelKey: model.key, name: model.name, status: hard.length ? "ineligible" : "provisional",
        reasons: [...hard, ...provisional], quality: evidence, qualitySources: quality.sources,
        listEstimate: provisional.length && !hard.length ? estimate.expenditure : null,
      })
    } else if (estimate.pool && estimate.mix && evidence.tier !== null) {
      eligible.push({
        entry, mix: estimate.mix, list: estimate.pool.monthly, tier: evidence.tier,
        lowerBoundOnly: Boolean(estimate.expenditure?.monthlyRangeUsd),
      })
    }
  }

  const evaluate = (candidate: Candidate, volume: Value) => ({
    candidate,
    allocation: priceAllocation(candidate.entry, line, assumptions, candidate.mix, volume, candidate.lowerBoundOnly),
  })
  const singles = eligible.map((candidate) => ({
    candidate,
    priced: makeScenario(candidate.entry.model.key === currentKey ? "keep" : "switch", [evaluate(candidate, requests)]),
  })).sort((left, right) => compareScenarios(left.priced, right.priced))

  if (current.expenditure?.monthlyRangeUsd) {
    warnings.push("DeepSeek request timing is unknown. The current price range is shown and comparisons use its lower bound; cache and capacity estimates on that endpoint require the mix.")
  }
  if (assumptions.validatedModelKeys?.length) {
    warnings.push("Workload validation is user-confirmed for the supplied model keys.")
  }
  const currentExclusion = exclusions.find(({ modelKey }) => modelKey === currentKey)
  if (currentExclusion) {
    warnings.push("Current model is a cost reference. " + currentExclusion.reasons.join(" "))
  }
  if (line.repeatedPrefixPercent > 0 && !Object.keys(assumptions.cacheByModel ?? {}).length) {
    warnings.push("A repeated prefix needs a confirmed reuse projection before caching can contribute savings.")
  }
  if (singles.length < 3) {
    warnings.push("Fewer than three single-model options have sufficient evidence, confirmed limits and usable pricing.")
  }

  const baseline = current.pool?.monthly
  const common = {
    workload: line, currentModel: currentEntry.model, minimumQualityTier: minimum,
    current: current.expenditure, currentRateSegments: current.pool?.segments ?? [],
    alternatives: singles.slice(0, 3).map(({ candidate, priced }) => makeAlternative(candidate, priced, line, baseline)),
    cheapestListModelKey: [...singles].sort((a, b) => compareList(a.priced, b.priced))[0]?.candidate.entry.model.key ?? null,
    exclusions,
  }
  if (!baseline || singles.length === 0) {
    return {
      ...common, status: baseline ? "quality-unresolved" : "unpriced", technical: null,
      monthlySavingsUsd: null, annualSavingsUsd: null, contributionsUsd: null, meterline: null, routingComparison: null,
      recommendation: baseline ? "Keep the current setup as a cost reference while validating a model for this workload."
        : "Confirm published pricing for the current model before estimating savings.",
      rationale: baseline ? "No recommendation meets the minimum quality, evidence and endpoint constraints."
        : "Missing baseline rates prevent a credible comparison.",
      warnings: [...warnings, baseline ? "No feasible scenario satisfies the workload constraints." : "The current list price is unresolved."],
    }
  }

  const currentCandidate = eligible.find(({ entry }) => entry.model.key === currentKey)
  const easyPercent = assumptions.routing?.easyPercent ?? defaultEasyPercent
  const confirmed = assumptions.routing?.confirmed ?? false
  const routes: PricedScenario[] = []
  if (currentCandidate && easyPercent > 0) {
    const easyShare = fraction(easyPercent)
    const retained = evaluate(currentCandidate, requests.mul(one.minus(easyShare)))
    for (const candidate of eligible) {
      if (sizeRank[candidate.entry.model.catalogueTier] >= sizeRank[currentEntry.model.catalogueTier] ||
          !candidate.list.lt(baseline)) continue
      routes.push(makeScenario("route", [retained, evaluate(candidate, requests.mul(easyShare))]))
    }
  }
  const bestRoute = routes.sort(compareScenarios)[0]
  const scenarios = singles.map(({ priced }) => priced).concat(confirmed ? routes : [])
  const winner = scenarios.sort(compareScenarios)[0]
  const savings = baseline.minus(winner.optimised)
  const names = winner.scenario.modelKeys.map((key) => catalogue.entries.get(key)?.model.name ?? key)
  const action = {
    keep: "Keep " + names[0],
    switch: "Switch to " + names[0],
    route: "Keep " + names[0] + " and route " + easyPercent + "% of easy requests to " + names[1],
  }[winner.scenario.kind]
  const actions = [action]
  if (winner.scenario.segments.some(({ cache }) => cache !== null)) actions.push("cache the eligible prefix")
  if (winner.optimised.lt(winner.cacheAllowed)) actions.push("batch delay-tolerant requests")
  const recommendation = (actions.length === 1 ? action : actions.slice(0, -1).join(", ") + " and " + actions.at(-1)) +
    (savings.lt(0) ? " to meet the workload constraints at a higher estimated cost." : ".")
  const offerScenarios = scenarios.filter(({ scenario }) => !current.expenditure?.monthlyRangeUsd ||
    !scenario.modelKeys.includes(currentKey))
  const plannedEntries = eligible.filter(({ entry }) => winner.scenario.modelKeys.includes(entry.model.key))
  for (const { entry } of plannedEntries) {
    if (nearLimit(entry, line)) {
      warnings.push(entry.model.name + " has average usage near a token limit. Check larger individual requests before adopting this plan.")
    }
  }

  return {
    ...common, status: "ready", technical: winner.scenario, recommendation,
    rationale: winner.scenario.kind === "keep" && savings.isZero()
      ? "The current configuration meets the workload constraints and has the lowest credible technical cost."
      : "This plan has the lowest estimated cost among scenarios that meet the workload constraints.",
    monthlySavingsUsd: serial(savings), annualSavingsUsd: serial(savings.mul(12)),
    contributionsUsd: contributions(baseline, winner),
    meterline: offerScenarios.length ? meterlineComparison(offerScenarios, winner, baseline) : null,
    routingComparison: bestRoute ? { easyPercent, confirmed, scenario: bestRoute.scenario } : null,
    warnings: [...warnings, ...winner.scenario.warnings],
  }
}

function sumKnown(values: readonly (string | null)[]) {
  const known = values.filter((value) => value !== null)
  return known.length === values.length ? sum(known.map((value) => new DecimalValue(value))) : null
}
const asString = (value: Value | null) => value === null ? null : serial(value)

export function optimiseWorkloads(input: unknown, catalogue: Catalogue, assumptions: unknown = {}): OptimisationReport {
  const { lines: workloads, supplied } = parseRequest(input, catalogue, assumptions)
  const lines = workloads.map((line) => optimiseLine(line, catalogue, supplied[line.lineId] ?? {}))
  const current = sumKnown(lines.map((line) => line.current?.monthlyUsd ?? null))
  const upper = sumKnown(lines.map((line) => line.current?.monthlyRangeUsd?.high ?? line.current?.monthlyUsd ?? null))
  const optimised = sumKnown(lines.map((line) => line.technical?.optimisedMonthlyUsd ?? null))
  const savings = sumKnown(lines.map((line) => line.monthlySavingsUsd))
  const meterline = sumKnown(lines.map((line) => line.meterline?.withOfferMonthlyUsd ?? line.technical?.optimisedMonthlyUsd ?? null))
  const additional = optimised && meterline ? optimised.minus(meterline) : null
  const contribution = (key: keyof Contributions) => serial(sum(lines.map((line) =>
    new DecimalValue(line.contributionsUsd?.[key] ?? "0"))))

  return reportSchema.parse({
    currency: "USD", policyVersion: 1, catalogueVersions: catalogue.versions,
    assumptions: reportAssumptions, suppliedAssumptions: supplied,
    deepSeekPeakSchedule: catalogue.peakSchedule ?? null,
    catalogueWarnings: [...catalogue.warnings], lines,
    totals: {
      currentMonthlyUsd: asString(current), currentAnnualUsd: asString(current?.mul(12) ?? null),
      currentMonthlyRangeUsd: current && upper && lines.some((line) => line.current?.monthlyRangeUsd)
        ? { low: serial(current), high: serial(upper) } : null,
      optimisedMonthlyUsd: asString(optimised), optimisedAnnualUsd: asString(optimised?.mul(12) ?? null),
      monthlySavingsUsd: asString(savings), annualSavingsUsd: asString(savings?.mul(12) ?? null),
      savingsPercent: savings && current?.gt(0) ? serial(savings.div(current).mul(100)) : null,
      contributionsUsd: savings ? {
        switching: contribution("switching"), caching: contribution("caching"),
        batching: contribution("batching"), routing: contribution("routing"),
      } : null,
      withMeterlineMonthlyUsd: asString(meterline),
      meterlineAdditionalMonthlySavingsUsd: asString(additional),
      totalMonthlySavingsWithMeterlineUsd: asString(savings && additional ? savings.plus(additional) : null),
    },
  })
}

