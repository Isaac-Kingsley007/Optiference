"use client"

import { useEffect, useState, type FormEvent } from "react"
import { optimiseWorkloads } from "@/lib/engine"
import { productionCatalogue } from "@/lib/engine/production-catalogue"
import { providers, qualityLevels, tasks, type Workload } from "@/lib/engine/schemas"
import { draftsSchema, makeDraft, maxLines, models, validateDraft, type Draft, type Field } from "@/lib/workloads"
import { AiIntake } from "./ai-intake"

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
  const [report, setReport] = useState<ReturnType<typeof optimiseWorkloads> | null>(null)
  const [storageError, setStorageError] = useState(false)
  const [reviewed, setReviewed] = useState(false)
  const requiresReview = drafts.some(draft => Object.keys(draft.status).length > 0)

  useEffect(() => {
    let initial: Draft[] = []
    try {
      const restored = draftsSchema.safeParse(JSON.parse(localStorage.getItem(storageKey) ?? "null"))
      if (restored.success) initial = restored.data
    } catch { /* The blank form also works with storage disabled. */ }
    const restore = setTimeout(() => setDrafts(initial.length ? initial : [makeDraft()]), 0)
    return () => clearTimeout(restore)
  }, [])

  function update(next: Draft[]) {
    setDrafts(next)
    setErrors({})
    setReport(null)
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

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (requiresReview && !reviewed) return
    const issues: Record<string, string> = {}
    const workloads: Workload[] = []
    for (const draft of drafts) {
      const result = validateDraft(draft)
      if (result.success) workloads.push(result.data)
      else for (const issue of result.error.issues) issues[draft.lineId + "-" + String(issue.path[0])] = issue.message
    }
    setErrors(issues)
    setReport(Object.keys(issues).length ? null : optimiseWorkloads(workloads, productionCatalogue))
  }

  function sample() {
    const common = { provider: "anthropic", modelId: "claude-sonnet-5-5", quality: "good enough is fine", repeatedPrefixPercent: "30" }
    update([...drafts.filter(hasEdits),
      makeDraft({ ...common, monthlyRequests: "40000", averageInputTokens: "2000", averageOutputTokens: "300", task: "chat" }),
      makeDraft({ ...common, monthlyRequests: "200000", averageInputTokens: "700", averageOutputTokens: "30", task: "classificationExtraction", delayTolerantPercent: "100" })].slice(0, maxLines))
  }

  return <section id="workloads" className="surface">
    <div className="toolbar"><div><h2>Workload editor</h2><p>Add one line per model and task.</p></div>
      <button type="button" onClick={sample} disabled={drafts.length > maxLines - 2}>Try an example</button>
    </div>
    {storageError && <p role="status">Draft storage is unavailable in this browser.</p>}
    {drafts.length > 0 && <AiIntake remaining={maxLines - drafts.filter(hasEdits).length}
      onAppend={lines => update([...drafts.filter(hasEdits), ...lines])} />}
    <form onSubmit={calculate} noValidate>
      {drafts.map((draft, index) => {
        function control(field: Field, label: string, options?: readonly (readonly [string, string])[], hint?: string) {
          const id = draft.lineId + "-" + field
          const status = draft.status[field]
          const issue = errors[id]
          const props = { id, value: draft.values[field], "aria-invalid": Boolean(issue), "aria-describedby": id + "-help" }
          return <div key={field} className="field">
            <label htmlFor={id}>{label}</label>
            {options ? <select {...props} onChange={event => change(draft, field, event.target.value)}>
              <option value="">Choose…</option>{options.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
            </select> : <input {...props} inputMode="decimal" maxLength={120} onChange={event => change(draft, field, event.target.value)} />}
            <small id={id + "-help"}>{issue ? <span className="error">{issue}</span> : hint}{status && <span className="field-status"> {status}</span>}</small>
          </div>
        }
        return <fieldset key={draft.lineId}>
          <legend>Workload {index + 1}</legend>
          <div className="fields">
            {control("provider", "Provider", providers.map(provider => [provider, providerLabels[provider]]))}
            {control("modelId", "Model", models.filter(model => model.provider === draft.values.provider).map(model => [model.modelId, model.name]))}
            {control("task", "Task", tasks.map(task => [task, taskLabels[task]]))}
            {control("quality", "Required quality", qualityLevels.map(quality => [quality, quality]))}
            {numericControls.map(([field, label, hint]) => control(field, label, undefined, hint))}
          </div>
          <button type="button" disabled={drafts.length < 2} onClick={() => update(drafts.filter(line => line.lineId !== draft.lineId))}>Remove workload {index + 1}</button>
        </fieldset>
      })}
      {requiresReview && <label className="mb-4 flex items-center gap-2">
        <input type="checkbox" checked={reviewed} onChange={event => setReviewed(event.target.checked)} />
        I reviewed the provided, inferred and missing fields.
      </label>}
      <div className="toolbar actions">
        <button type="button" disabled={!drafts.length || drafts.length >= maxLines} onClick={() => update([...drafts, makeDraft()])}>Add workload</button>
        <button type="button" disabled={!drafts.length} onClick={() => update([makeDraft()])}>Reset draft</button>
        <button className="primary" disabled={!drafts.length || (requiresReview && !reviewed)}>Calculate costs</button>
      </div>
      {Object.keys(errors).length > 0 && <p role="alert">Review the highlighted fields before calculating.</p>}
    </form>
    {report && <div className="estimate" role="status">
      <h3>Monthly estimate</h3>
      <dl>{([
        ["Current", report.totals.currentMonthlyUsd],
        ["Optimised", report.totals.optimisedMonthlyUsd],
        ["Savings", report.totals.monthlySavingsUsd],
      ] as const).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value === null ? "Unavailable" : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(value))}</dd></div>)}</dl>
      {report.lines.flatMap(line => line.warnings.map(warning => <p key={line.workload.lineId + warning}>{warning}</p>))}
    </div>}
  </section>
}

