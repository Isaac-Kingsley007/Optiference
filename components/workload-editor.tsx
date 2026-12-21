"use client"

import dynamic from "next/dynamic"
import { useEffect, useRef, useState, type FormEvent } from "react"
import type { OptimisationReport } from "@/lib/engine/results"
import type { Workload } from "@/lib/engine/schemas"
import { makeDraft, maxLines, models, providers, qualityLevels, tasks, type Draft, type Field } from "@/lib/workload-options"
import { AiIntake } from "./ai-intake"

const SavingsReport = dynamic(() => import("./savings-report").then(module => module.SavingsReport), {
  loading: () => <p className="mt-5 text-muted" role="status">Loading savings report…</p>,
})

const storageKey = "optiference-draft-v1"
const providerLabels = { openai: "OpenAI", anthropic: "Anthropic", google: "Google Gemini", mistral: "Mistral", deepseek: "DeepSeek", groq: "Groq" }
const taskLabels = { chat: "Chat", classificationExtraction: "Classification / extraction", summarisation: "Summarisation", codeGeneration: "Code generation", ragQA: "RAG / Q&A", agenticMultiStep: "Agentic / multi-step" }
const numericControls = [
  ["monthlyRequests", "Monthly requests", "Total API calls per month"],
  ["averageInputTokens", "Average input tokens", "Prompt and context tokens per request"],
  ["averageOutputTokens", "Average output tokens", "Billable response tokens per request"],
  ["repeatedPrefixPercent", "Repeated input prefix (%)", "Share of input repeated at the start of requests"],
  ["delayTolerantPercent", "Delay-tolerant requests (%)", "Share of calls that can wait up to 24 hours"],
] as const

function hasEdits(draft: Draft) {
  return Object.keys(draft.status).length > 0 || Object.entries(draft.values).some(([key, value]) =>
    key === "repeatedPrefixPercent" || key === "delayTolerantPercent" ? value !== "0" : value !== "")
}

export function WorkloadEditor() {
  const [drafts, setDrafts] = useState<Draft[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [report, setReport] = useState<OptimisationReport | null>(null)
  const [calculating, setCalculating] = useState(false)
  const [calculationError, setCalculationError] = useState(false)
  const draftRevision = useRef(0)
  const [storageError, setStorageError] = useState(false)
  const [reviewed, setReviewed] = useState(false)
  const requiresReview = drafts.some(draft => Object.keys(draft.status).length > 0)

  useEffect(() => {
    let cancelled = false
    const restore = setTimeout(async () => {
      let initial: Draft[] = []
      try {
        const stored = localStorage.getItem(storageKey)
        if (stored) {
          const { draftsSchema } = await import("@/lib/workloads")
          const restored = draftsSchema.safeParse(JSON.parse(stored))
          if (restored.success) initial = restored.data
        }
      } catch { /* The blank form also works with storage disabled. */ }
      if (!cancelled) setDrafts(initial.length ? initial : [makeDraft()])
    }, 0)
    return () => { cancelled = true; clearTimeout(restore) }
  }, [])

  function update(next: Draft[]) {
    draftRevision.current += 1
    setDrafts(next)
    setErrors({})
    setReport(null)
    setCalculationError(false)
    setReviewed(false)
    try { localStorage.setItem(storageKey, JSON.stringify(next)) }
    catch { setStorageError(true) }
  }

  function change(draft: Draft, field: Field, value: string) {
    const values = { ...draft.values, [field]: value }
    const status = { ...draft.status }
    delete status[field]
    if (field === "provider") {
      values.modelId = ""
      delete status.modelId
    }
    update(drafts.map(line => line.lineId === draft.lineId ? { ...line, values, status } : line))
  }

  async function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (calculating || (requiresReview && !reviewed)) return
    setReport(null)
    setCalculationError(false)

    const revision = draftRevision.current
    setCalculating(true)
    try {
      const { validateDraft } = await import("@/lib/workloads")
      if (revision !== draftRevision.current) return
      const issues: Record<string, string> = {}
      const workloads: Workload[] = []
      for (const draft of drafts) {
        const result = validateDraft(draft)
        if (result.success) workloads.push(result.data)
        else for (const issue of result.error.issues) issues[draft.lineId + "-" + String(issue.path[0])] = issue.message
      }
      setErrors(issues)
      if (Object.keys(issues).length) return
      const [{ optimiseWorkloads }, { productionCatalogue }] = await Promise.all([
        import("@/lib/engine"),
        import("@/lib/engine/production-catalogue"),
      ])
      if (revision === draftRevision.current) setReport(optimiseWorkloads(workloads, productionCatalogue))
    } catch {
      if (revision === draftRevision.current) setCalculationError(true)
    } finally {
      setCalculating(false)
    }
  }

  function sample() {
    const common = { provider: "anthropic", modelId: "claude-sonnet-5-5", quality: "good enough is fine", repeatedPrefixPercent: "30" }
    update([...drafts.filter(hasEdits),
      makeDraft({ ...common, monthlyRequests: "40000", averageInputTokens: "2000", averageOutputTokens: "300", task: "chat" }),
      makeDraft({ ...common, monthlyRequests: "200000", averageInputTokens: "700", averageOutputTokens: "30", task: "classificationExtraction", delayTolerantPercent: "100" })].slice(0, maxLines))
  }

  return <section id="workloads" tabIndex={-1} className="rounded-2xl border border-line bg-surface p-[clamp(15px,4vw,34px)]">
    <div className="flex flex-wrap items-center gap-3 justify-between"><div><h2 className="text-3xl font-bold">Workload editor</h2><p className="text-muted">Add one line per model and task.</p></div>
      <button className="inline-block min-h-10.5 cursor-pointer rounded-md border border-line px-4 py-2 disabled:cursor-default disabled:opacity-50" type="button" onClick={sample} disabled={!drafts.length || drafts.length > maxLines - 2}>Try an example</button>
    </div>
    {storageError && <p className="text-muted" role="status">Draft storage is unavailable in this browser.</p>}
    {drafts.length > 0 && <AiIntake remaining={maxLines - drafts.filter(hasEdits).length}
      onAppend={lines => update([...drafts.filter(hasEdits), ...lines])} />}
    <form onSubmit={calculate} noValidate>
      {drafts.map((draft, index) => {
        function control(field: Field, label: string, options?: readonly (readonly [string, string])[], hint?: string) {
          const id = draft.lineId + "-" + field
          const status = draft.status[field]
          const issue = errors[id]
          const props = { id, value: draft.values[field], "aria-invalid": Boolean(issue), "aria-describedby": id + "-help" }
          return <div key={field} className="grid min-w-0 content-start gap-1">
            <label className="font-semibold" htmlFor={id}>{label}</label>
            {options ? <select className="w-full min-h-10.5 rounded-md border border-line bg-canvas p-2 aria-invalid:border-red-300" {...props} onChange={event => change(draft, field, event.target.value)}>
              <option value="">Choose…</option>{options.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
            </select> : <input className="w-full min-h-10.5 rounded-md border border-line bg-canvas p-2 aria-invalid:border-red-300" {...props} inputMode="decimal" maxLength={120} onChange={event => change(draft, field, event.target.value)} />}
            <small className="text-muted" id={id + "-help"}>{issue ? <span className="text-red-300">{issue}</span> : hint}{status && <span className="font-semibold text-accent capitalize"> {status}</span>}</small>
          </div>
        }
        return <fieldset className="my-5 min-w-0 rounded-lg border border-line p-4" key={draft.lineId}>
          <legend className="px-2 text-lg font-semibold">Workload {index + 1}</legend>
          <div className="mt-3 mb-4 grid grid-cols-[repeat(auto-fit,minmax(min(205px,100%),1fr))] gap-3.5">
            {control("provider", "Provider", providers.map(provider => [provider, providerLabels[provider]]))}
            {control("modelId", "Model", models.filter(model => model.provider === draft.values.provider).map(model => [model.modelId, model.name]))}
            {control("task", "Task", tasks.map(task => [task, taskLabels[task]]))}
            {control("quality", "Required quality", qualityLevels.map(quality => [quality, quality]))}
            {numericControls.map(([field, label, hint]) => control(field, label, undefined, hint))}
          </div>
          <button className="inline-block min-h-10.5 cursor-pointer rounded-md border border-line px-4 py-2 disabled:cursor-default disabled:opacity-50" type="button" disabled={drafts.length < 2} onClick={() => update(drafts.filter(line => line.lineId !== draft.lineId))}>Remove workload {index + 1}</button>
        </fieldset>
      })}
      {requiresReview && <label className="mb-4 flex items-center gap-2 font-semibold">
        <input type="checkbox" checked={reviewed} onChange={event => setReviewed(event.target.checked)} />
        I reviewed the provided, inferred and missing fields.
      </label>}
      <div className="flex flex-wrap items-center gap-3">
        <button className="inline-block min-h-10.5 cursor-pointer rounded-md border border-line px-4 py-2 disabled:cursor-default disabled:opacity-50" type="button" disabled={!drafts.length || drafts.length >= maxLines} onClick={() => update([...drafts, makeDraft()])}>Add workload</button>
        <button className="inline-block min-h-10.5 cursor-pointer rounded-md border border-line px-4 py-2 disabled:cursor-default disabled:opacity-50" type="button" disabled={!drafts.length} onClick={() => update([makeDraft()])}>Reset draft</button>
        <button className="inline-block min-h-10.5 cursor-pointer rounded-md border border-line px-4 py-2 disabled:cursor-default disabled:opacity-50 bg-accent font-bold text-canvas" disabled={!drafts.length || calculating || (requiresReview && !reviewed)}>{calculating ? "Calculating…" : "Calculate costs"}</button>
      </div>
      {Object.keys(errors).length > 0 && <p className="text-red-300" role="alert">Review the highlighted fields before calculating.</p>}
      {calculationError && <p className="text-red-300" role="alert">The calculator could not load. Try again or reload the page to restore your draft.</p>}
    </form>
    {report && <SavingsReport report={report} />}
  </section>
}

