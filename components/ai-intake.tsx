"use client"

import { useState } from "react"
import type { Draft } from "@/lib/workload-options"

export function AiIntake({ onAppend, remaining }: { onAppend: (drafts: Draft[]) => void; remaining: number }) {
  const [description, setDescription] = useState("")
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")
  const [extracted, setExtracted] = useState<Draft[]>([])

  async function extract() {
    setBusy(true)
    setMessage("")
    setExtracted([])
    try {
      const response = await fetch("/api/intake", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }), signal: AbortSignal.timeout(25_000) })
      const body: unknown = await response.json()
      if (!response.ok) {
        setMessage(body && typeof body === "object" && "error" in body && typeof body.error === "string"
          ? body.error : "AI intake is unavailable. Continue with the manual form.")
        return
      }
      const { extractionToDrafts } = await import("@/lib/intake-schema")
      setExtracted(extractionToDrafts(body))
      setMessage("Workloads extracted. Add them to review and edit their fields.")
    } catch {
      setMessage("AI intake is unavailable. Continue with the manual form.")
    } finally { setBusy(false) }
  }

  return <section className="mt-5 mb-5 space-y-2 border-t border-line pt-4">
    <h3 className="text-lg font-semibold">Describe your workloads</h3>
    <label htmlFor="workload-description" className="sr-only">Workload description</label>
    <textarea className="w-full min-h-25 rounded-md border border-line bg-canvas p-2 aria-invalid:border-red-300" id="workload-description" maxLength={2500} value={description} disabled={busy}
      placeholder="We use Claude Sonnet 5.5 for support chat, about 40,000 requests per month…"
      aria-describedby="description-help"
      onChange={event => { setDescription(event.target.value); setExtracted([]); setMessage("") }} />
    <p className="text-muted" id="description-help">Optional. Your description is sent to Gemini for extraction. Leave out private data and API keys.</p>
    <div className="flex flex-wrap items-center gap-3">
      <button className="inline-block min-h-10.5 cursor-pointer rounded-md border border-line px-4 py-2 disabled:cursor-default disabled:opacity-50" type="button" onClick={extract} disabled={busy || description.trim().length < 10 || remaining < 1}>
        {busy ? "Extracting…" : "Extract with AI"}
      </button>
      {extracted.length > 0 && <button className="inline-block min-h-10.5 cursor-pointer rounded-md border border-line px-4 py-2 disabled:cursor-default disabled:opacity-50" type="button" disabled={extracted.length > remaining} onClick={() => {
        onAppend(extracted)
        setExtracted([])
        setMessage("Added to the editor. Review the labelled fields before calculating.")
      }}>Add {extracted.length} to editor</button>}
    </div>
    <p className="text-muted" role="status">{extracted.length > remaining ? "Remove a workload to make room for the extracted lines." : message}</p>
  </section>
}
