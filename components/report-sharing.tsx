"use client"

import { useState, type FormEvent } from "react"
import type { OptimisationReport } from "@/lib/engine/results"
import { spendBands } from "@/lib/public-report"
import { reportAction } from "@/lib/report-actions"

const button = "inline-flex min-h-10.5 items-center rounded-md border border-line px-4 py-2 font-semibold disabled:opacity-50"
const field = "w-full rounded-md border border-line bg-canvas p-2"
type ContactAction = "email" | "price-alert" | "meterline-call"

async function send(body: object) {
  const response = await fetch("/api/reports", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    signal: AbortSignal.timeout(25_000),
  })
  const result = await response.json()
  if (!response.ok) throw new Error(typeof result.error === "string" ? result.error : "The request could not be completed.")
  return result
}

export function ReportSharing({ report }: { report: OptimisationReport }) {
  const [saved, setSaved] = useState<{ id: string; url: string } | null>(null)
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")
  const [contact, setContact] = useState<ContactAction>("email")
  const kind = reportAction(report.totals.monthlySavingsUsd)

  async function save() {
    setBusy(true)
    setMessage("")
    try {
      const result = await send({ action: "share", publicConsent: consent, workloads: report.lines.map(line => line.workload), assumptions: report.suppliedAssumptions })
      setSaved({ id: result.id, url: new URL(result.path, window.location.origin).href })
      setMessage("Public link created.")
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not create the link.") }
    finally { setBusy(false) }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!saved) return
    const data = new FormData(event.currentTarget)
    const email = data.get("email")
    const company = data.get("company")
    const role = data.get("role")
    const spendBand = data.get("spendBand")
    setBusy(true)
    setMessage("")
    try {
      const result = await send(contact === "email" ? {
        action: "email", reportId: saved.id, email,
        company: company || undefined, role: role || undefined, spendBand: spendBand || undefined,
      } : { action: "interest", reportId: saved.id, email, kind: contact, consent: data.has("consent") })
      setMessage(result.message)
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not submit your request.") }
    finally { setBusy(false) }
  }

  return <section aria-labelledby="report-sharing" className={"space-y-3 rounded-xl border bg-canvas p-4 sm:p-5 " + (kind === "meterline-call" ? "border-accent" : "border-line")}>
    <h4 id="report-sharing" className="text-lg font-bold">Share or email this report</h4>
    {kind === "meterline-call" && <p className="font-semibold text-accent">Interested in a call with Meterline? Register your interest below. Booking is not active.</p>}
    {kind === "price-alert" && <p className="text-muted">Savings are limited for this setup. You can sign up for price drops below.</p>}
    <p className="text-sm text-muted">Anyone with the link can see models, request and token volumes, and savings. Contact details and AI descriptions stay private.</p>
    {!saved ? <>
      <label className="flex items-start gap-2"><input className="mt-1" type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} />Make these report details public to anyone with the link.</label>
      <button className={button + " bg-accent text-canvas"} type="button" disabled={!consent || busy} onClick={save}>{busy ? "Saving…" : "Create public link"}</button>
    </> : <>
      <div className="flex flex-wrap gap-2">
        <input className={field + " min-w-0 flex-1"} aria-label="Public report link" readOnly value={saved.url} />
        <button className={button} type="button" onClick={async () => {
          try { await navigator.clipboard.writeText(saved.url); setMessage("Link copied.") }
          catch { setMessage("Select the link above to copy it.") }
        }}>Copy link</button>
        <a className={button} href={saved.url}>Open public report</a>
      </div>
      <form className="space-y-3" onSubmit={submit}>
        <label className="block">What would you like to do?
          <select className={field} value={contact} onChange={event => { setContact(event.target.value as ContactAction); setMessage("") }}>
            <option value="email">Email me this report</option>
            {kind === "price-alert" && <option value="price-alert">Tell me when prices drop for my stack</option>}
            {kind === "meterline-call" && <option value="meterline-call">Register interest in a Meterline call</option>}
          </select>
        </label>
        <label className="block">Email<input className={field} type="email" autoComplete="email" name="email" required maxLength={254} /></label>
        {contact === "email" ? <div className="grid gap-3 sm:grid-cols-3">
          <label>Company (optional)<input className={field} name="company" maxLength={100} autoComplete="organization" /></label>
          <label>Role (optional)<input className={field} name="role" maxLength={100} autoComplete="organization-title" /></label>
          <label>Monthly LLM spend (optional)<select className={field} name="spendBand">
            <option value="">Choose a range</option>{spendBands.map(band => <option key={band}>{band}</option>)}
          </select></label>
        </div> : <label key={contact} className="flex items-start gap-2"><input className="mt-1" type="checkbox" name="consent" required />
          {contact === "price-alert" ? "I agree to receive price alerts when available." : "I agree to be contacted about a Meterline call."}
        </label>}
        <button className={button + " bg-accent text-canvas"} disabled={busy}>{busy ? "Submitting…" : contact === "email" ? "Send report" : "Save preference"}</button>
      </form>
    </>}
    <p role="status" className="text-sm text-muted">{message}</p>
  </section>
}
