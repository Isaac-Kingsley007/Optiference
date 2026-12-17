import { useEffect, useRef, useState } from "react"
import type { LineReport, OptimisationReport, Segment } from "@/lib/engine/results"
import { reportAction } from "@/lib/report-actions"

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const money = (value: string | null) => value === null ? "Unavailable" : usd.format(Number(value))
const modes = { standard: "Standard", cache: "Cache", batch: "Batch", "batch-cache": "Batch + cache" }
const tiers = { 1: "Basic", 2: "Standard", 3: "Frontier" }
const contributions = [
  ["switching", "Model switching"], ["caching", "Prompt caching"],
  ["batching", "Batch processing"], ["routing", "Routing"],
] as const
const panel = "rounded-xl border border-line bg-canvas p-4 sm:p-5"
const link = "text-accent underline underline-offset-4"
const disclosure = "rounded-lg border border-line p-3"
const action = "inline-flex min-h-10.5 items-center rounded-md border border-line px-4 py-2 font-semibold"

function PricingSegments({ segments }: { segments: Segment[] }) {
  if (!segments.length) return <p className="text-muted">No usable rates were found.</p>
  return <ul className="space-y-3">
    {segments.map((segment, index) => <li key={index} className="break-words border-l border-line pl-3 text-sm">
      <p className="font-semibold">{segment.modelKey} · {modes[segment.mode]} · {money(segment.monthlyUsd)}</p>
      <p className="text-muted">{Number(segment.requests).toLocaleString("en-US")} requests · Input {money(segment.monthlyInputUsd)} · Output {money(segment.monthlyOutputUsd)} · Storage {money(segment.storageUsd)}</p>
      <p className="text-muted">USD per million tokens: input {segment.rates.input ?? "unknown"}, output {segment.rates.output ?? "unknown"}
        {segment.cache && ", cached read " + (segment.rates.cacheRead ?? "unknown")}
        {segment.cache?.writeTtl && ", cache write " + (segment.rates.cacheWrites[segment.cache.writeTtl] ?? "unknown")}
        {segment.cache && segment.rates.storagePerMillionTokenHour !== null && ", storage " + segment.rates.storagePerMillionTokenHour + " per million token-hours"}.</p>
      {segment.condition.type === "inputTokens" && <p className="text-muted">Input band: {segment.condition.minExclusive !== undefined && "over " + segment.condition.minExclusive}
        {segment.condition.minExclusive !== undefined && segment.condition.maxInclusive !== undefined && " and "}
        {segment.condition.maxInclusive !== undefined && "up to " + segment.condition.maxInclusive} tokens.</p>}
      {segment.condition.type !== "default" && segment.condition.type !== "inputTokens" && <p className="text-muted">{segment.condition.type === "peak" ? "Peak" : "Off-peak"} tariff</p>}
      {segment.cache && <p className="text-muted">Cache: {segment.cache.prefixTokens} prefix tokens, {segment.cache.reads} reads, {segment.cache.writes} writes, {segment.cache.ordinaryMisses} misses
        {segment.cache.retention && " · Retention " + segment.cache.retention}.</p>}
      <p><a className={link} href={segment.pricingUrl}>Published pricing</a> <span className="text-muted">· Checked {segment.checkedAt}</span></p>
      {segment.sources.filter(source => source !== segment.pricingUrl).map(source =>
        <a className={link + " mr-3 inline-block"} href={source} key={source}>{new URL(source).hostname + new URL(source).pathname.split("/").filter(Boolean).at(-1)?.replace(/^/, " / ")}</a>)}
    </li>)}
  </ul>
}

function WorkloadResult({ line, index }: { line: LineReport; index: number }) {
  const increase = line.monthlySavingsUsd !== null && Number(line.monthlySavingsUsd) < 0
  return <article className={panel + " space-y-4"}>
    <h4 className="text-lg font-bold">Workload {index + 1} · {line.currentModel.name}</h4>
    <p className="text-muted">Current {money(line.current?.monthlyUsd ?? null)} / mo · Optimised {money(line.technical?.optimisedMonthlyUsd ?? null)} / mo</p>
    {line.current?.monthlyRangeUsd && <p className="text-muted">Current estimate ranges from {money(line.current.monthlyRangeUsd.low)} to {money(line.current.monthlyRangeUsd.high)} per month.</p>}
    <p className="font-semibold">{line.recommendation}</p>
    <p className="text-muted">{line.rationale}</p>
    <p className={increase ? "font-semibold text-red-300" : "font-semibold text-accent"}>
      {increase ? "Monthly cost increase " + money(line.monthlySavingsUsd!.slice(1)) : "Monthly savings " + money(line.monthlySavingsUsd)}
    </p>
    <section aria-label="Model comparisons">
      <h5 className="font-semibold">Qualifying model options</h5>
      {line.alternatives.length < 3 && <p className="mt-1 text-sm text-muted">{line.alternatives.length} of 3 options qualify. See exclusions for the specific quality, evidence, or pricing gaps.</p>}
      <ul className="mt-3 grid gap-3 lg:grid-cols-3">
        {line.alternatives.map(option => <li key={option.model.key} className="min-w-0 space-y-2 rounded-lg border border-line p-3">
          <p className="font-semibold">{option.model.name}</p>
          <p className="text-sm">{money(option.scenario.optimisedMonthlyUsd)} / mo · {option.quality.tier === null ? "Unrated" : tiers[option.quality.tier]}</p>
          <p className="text-sm text-muted">List price {money(option.scenario.listMonthlyUsd)} / mo{option.model.key === line.cheapestListModelKey && " · Lowest qualifying list price"}</p>
          <p className="text-sm text-muted">{option.quality.reason} {option.tradeOff}</p>
          {option.qualitySources.map((source, position) => <a className={link + " mr-2 text-sm"} key={source} href={source}>{position === 0 ? "Quality evidence" : "Source " + (position + 1)}</a>)}
          <details className="text-sm">
            <summary className="cursor-pointer">Applied rates</summary>
            <PricingSegments segments={option.scenario.segments} />
          </details>
        </li>)}
      </ul>
    </section>
    <details className={disclosure}>
      <summary className="cursor-pointer font-semibold">Calculation and pricing sources</summary>
      <div className="mt-3 space-y-3">
        <p className="text-sm">Baseline {money(line.current?.monthlyUsd ?? null)} → selected list price {money(line.technical?.listMonthlyUsd ?? null)} → with caching allowed {money(line.technical?.cacheAllowedMonthlyUsd ?? null)} → with batch allowed {money(line.technical?.optimisedMonthlyUsd ?? null)}.</p>
        {line.routingComparison && <p className="text-sm text-muted">{line.routingComparison.confirmed ? "Confirmed" : "Illustrative"} routing of {line.routingComparison.easyPercent}% would cost {money(line.routingComparison.scenario.optimisedMonthlyUsd)} / mo.</p>}
        <p className="font-semibold">Current rates</p>
        <PricingSegments segments={line.currentRateSegments} />
        <p className="font-semibold">Recommended rates</p>
        <PricingSegments segments={line.technical?.segments ?? []} />
      </div>
    </details>
    {!!line.exclusions.length && <details className={disclosure}>
      <summary className="cursor-pointer font-semibold">Excluded and provisional models ({line.exclusions.length})</summary>
      <ul className="mt-3 space-y-2 text-sm">{line.exclusions.map(item => <li key={item.modelKey}>
        <strong>{item.name}</strong> <span className="capitalize text-muted">· {item.status}</span>
        <p className="text-muted">{item.reasons.join(" ")}</p>
      </li>)}</ul>
    </details>}
    {!!line.warnings.length && <ul className="list-disc space-y-1 pl-5 text-sm text-muted">{line.warnings.map(warning => <li key={warning}>{warning}</li>)}</ul>}
  </article>
}

function NextAction({ totals }: { totals: OptimisationReport["totals"] }) {
  const kind = reportAction(totals.monthlySavingsUsd)
  const [interested, setInterested] = useState(false)
  if (kind === "review") return <div className={panel}>
    <h4 className="font-bold">Review your next change</h4>
    <p className="mt-1 text-muted">Check the recommended workloads and adjust any estimated inputs.</p>
    <a className={action + " mt-3"} href="#workloads">Revise inputs</a>
  </div>

  const high = kind === "meterline-call"
  return <div className={panel + (high ? " border-accent" : "")}>
    <h4 className="text-lg font-bold">{high ? "Discuss your savings with Meterline" : "Limited savings for this setup"}</h4>
    <p className="mt-1 text-muted">{high
      ? "Meterline is fictional. This report does not include a live booking service."
      : "Your independent savings are below $50 a month. Price alerts are not active yet."}</p>
    <button className={action + " mt-3 cursor-pointer bg-accent text-canvas"} type="button" aria-pressed={interested} onClick={() => setInterested(!interested)}>
      {high ? "Mark interest in a Meterline call" : "Tell me when prices drop for my stack"}
    </button>
    <p role="status" className="mt-2 text-sm text-muted">{interested ? "Interest noted for this report session. No booking, signup or notification was sent." : "You can mark interest during this report session."}</p>
  </div>
}

export function SavingsReport({ report }: { report: OptimisationReport }) {
  const section = useRef<HTMLElement>(null)
  useEffect(() => { section.current?.focus() }, [report])
  const { totals } = report
  const negative = totals.monthlySavingsUsd !== null && Number(totals.monthlySavingsUsd) < 0
  const values = totals.contributionsUsd
  const max = values ? Math.max(1, ...Object.values(values).map(value => Math.abs(Number(value)))) : 1
  const stats = [
    ["Current monthly spend", totals.currentMonthlyUsd],
    ["Optimised monthly spend", totals.optimisedMonthlyUsd],
    [negative ? "Monthly cost increase" : "Monthly savings", negative ? totals.monthlySavingsUsd?.slice(1) ?? null : totals.monthlySavingsUsd],
    [negative ? "Annual cost increase" : "Annual savings", negative ? totals.annualSavingsUsd?.slice(1) ?? null : totals.annualSavingsUsd],
  ] as const
  return <section ref={section} id="savings-report" tabIndex={-1} aria-labelledby="report-title" className="mt-8 scroll-mt-4 space-y-5 border-t border-line pt-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h3 id="report-title" className="text-2xl font-bold sm:text-3xl">Your savings report</h3><p className="text-muted">Estimated USD costs based on the workloads you entered.</p></div>
      <a href="#workloads" className={action}>Revise inputs</a>
    </div>
    <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map(([label, value], index) => <div key={label} className={panel}>
        <dt className="text-sm text-muted">{label}</dt>
        <dd className={"mt-1 break-words text-2xl font-bold " + (index < 2 ? "" : negative ? "text-red-300" : "text-accent")}>{money(value)}</dd>
      </div>)}
    </dl>
    {totals.currentMonthlyRangeUsd && <p className="text-muted">Current monthly range: {money(totals.currentMonthlyRangeUsd.low)} to {money(totals.currentMonthlyRangeUsd.high)}. Savings use the lower baseline estimate.</p>}
    {totals.monthlySavingsUsd === null && <p className="text-muted">Combined savings are unavailable while any workload has unresolved pricing or quality requirements.</p>}
    <div className={panel}>
      <h4 className="text-lg font-bold">What contributes to savings</h4>
      <p className="text-sm text-muted">Monthly impact from the selected plans. Negative amounts show extra cost.</p>
      {values ? <dl className="mt-4 space-y-3">
        {contributions.map(([key, label]) => {
          const amount = Number(values[key])
          return <div key={key} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1">
            <dt>{label}</dt><dd className="tabular-nums">{money(values[key])}</dd>
            <div aria-hidden="true" className="col-span-2 h-2 rounded-full bg-surface">
              <div className={"h-full rounded-full " + (amount < 0 ? "bg-red-300" : "bg-accent")} style={{ width: (Math.abs(amount) / max * 100) + "%" }} />
            </div>
          </div>
        })}
      </dl> : <p className="mt-3 text-muted">Resolve the workload warnings to see combined contributions.</p>}
    </div>
    <aside className={panel + " space-y-2"}>
      <h4 className="text-lg font-bold">Meterline committed capacity</h4>
      <p className="text-muted">Hypothetical offer of 20% off eligible list prices. It is compared separately with the best technical plan.</p>
      <p>Without Meterline <strong>{money(totals.optimisedMonthlyUsd)}</strong> / mo · With the offer <strong>{money(totals.withMeterlineMonthlyUsd)}</strong> / mo</p>
      <p>Additional monthly savings <strong>{money(totals.meterlineAdditionalMonthlySavingsUsd)}</strong></p>
      {!!report.lines.some(line => line.meterline) && <details>
        <summary className="cursor-pointer">Offer basis by workload</summary>
        <ul className="mt-2 space-y-1 text-sm text-muted">{report.lines.map((line, index) => <li key={line.workload.lineId}>Workload {index + 1}: {line.meterline
          ? "eligible list spend " + money(line.meterline.eligibleListMonthlyUsd) + ", offer price " + money(line.meterline.offerMonthlyUsd) + " / mo"
          : "offer unavailable"}</li>)}</ul>
      </details>}
    </aside>
    <NextAction key={totals.monthlySavingsUsd} totals={totals} />
    <div className="space-y-3"><h4 className="text-xl font-bold">Workload breakdown</h4>
      {report.lines.map((line, index) => <WorkloadResult key={line.workload.lineId} line={line} index={index} />)}
    </div>
    <details className={disclosure}>
      <summary className="cursor-pointer font-semibold">Assumptions and catalogue notes</summary>
      <p className="mt-3 text-sm text-muted">Model list {report.catalogueVersions.models} · Prices {report.catalogueVersions.pricing} · Quality evidence {report.catalogueVersions.quality}</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
        {[...report.assumptions, ...report.catalogueWarnings].map(note => <li key={note}>{note}</li>)}
      </ul>
    </details>
  </section>
}
