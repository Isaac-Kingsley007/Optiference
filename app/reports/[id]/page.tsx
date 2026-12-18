import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { cache, Suspense } from "react"
import { formatUsd } from "@/lib/public-report"
import { loadPublicReport, reportOrigin } from "@/lib/report-store"

const getReport = cache(loadPublicReport)
type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const result = await getReport(id)
  if (result.status !== "ready") return { title: "Report unavailable | Optiference", robots: { index: false, follow: false } }
  const savings = result.report.monthlySavingsUsd
  const title = savings === null ? "Shared inference estimate | Optiference"
    : Number(savings) < 0 ? formatUsd(savings.slice(1)) + " estimated monthly cost increase | Optiference"
      : formatUsd(savings) + " estimated monthly savings | Optiference"
  const description = "Shared LLM workload cost estimate from Optiference."
  const origin = reportOrigin()
  const image = (origin ?? "") + "/reports/" + id + "/preview"
  return {
    title, description, robots: { index: false, follow: false },
    openGraph: { title, description, url: origin ? origin + "/reports/" + id : undefined, images: [{ url: image, width: 1200, height: 630, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  }
}

async function SharedReport({ params }: Props) {
  const { id } = await params
  const result = await getReport(id)
  if (result.status === "missing") notFound()
  if (result.status === "unavailable") return <p role="status">Report storage is temporarily unavailable. Try again shortly.</p>
  const { report } = result
  return <div className="space-y-6">
    <header><h1 className="text-3xl font-bold">Shared savings report</h1>
      <p className="mt-2 text-muted">Anyone with this link can see the estimates and workload details below. Pricing snapshot {report.pricingDate}.</p>
    </header>
    <dl className="grid gap-3 sm:grid-cols-2">
      {([
        ["Current monthly spend", report.currentMonthlyUsd], ["Optimised monthly spend", report.optimisedMonthlyUsd],
        ["Monthly savings", report.monthlySavingsUsd], ["Annual savings", report.annualSavingsUsd],
        ["Monthly spend with hypothetical Meterline offer", report.withMeterlineMonthlyUsd],
      ] as const).map(([label, value]) => <div className="rounded-lg border border-line p-4" key={label}>
        <dt className="text-muted">{label}</dt><dd className="text-xl font-bold">{formatUsd(value)}</dd>
      </div>)}
    </dl>
    <div className="space-y-3"><h2 className="text-xl font-semibold">Workloads</h2>
      {report.lines.map((line, index) => <article key={index} className="space-y-2 rounded-lg border border-line p-4">
        <h3 className="font-bold">{line.model}</h3>
        <p className="text-muted">{line.monthlyRequests.toLocaleString("en-US")} requests per month · {line.averageInputTokens.toLocaleString("en-US")} input / {line.averageOutputTokens.toLocaleString("en-US")} output tokens per request</p>
        <p>{formatUsd(line.currentMonthlyUsd)} current · {formatUsd(line.optimisedMonthlyUsd)} optimised per month</p>
        <p>{line.recommendation}</p>
      </article>)}
    </div>
  </div>
}

export default function ReportPage({ params }: Props) {
  return <main className="mx-auto w-full max-w-4xl space-y-6 p-5 sm:p-10">
    <Link className="text-accent underline" href="/">Estimate my workloads</Link>
    <Suspense fallback={<p role="status">Loading report…</p>}><SharedReport params={params} /></Suspense>
  </main>
}
