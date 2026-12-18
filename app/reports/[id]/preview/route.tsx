import { ImageResponse } from "next/og"
import { formatUsd } from "@/lib/public-report"
import { loadPublicReport } from "@/lib/report-store"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const result = await loadPublicReport(id)
  if (result.status !== "ready") return new Response("Preview unavailable", { status: result.status === "missing" ? 404 : 503 })
  const value = result.report.monthlySavingsUsd
  const increase = value !== null && Number(value) < 0
  const amount = formatUsd(increase ? value.slice(1) : value)
  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: 82, width: "100%", height: "100%", background: "#101713", color: "#eff5ed" }}>
      <div style={{ fontSize: 40 }}>Optiference</div>
      <div style={{ fontSize: amount.length > 17 ? 50 : 82, fontWeight: 700, marginTop: 70, color: "#c5ef91" }}>{amount}</div>
      <div style={{ fontSize: 34, marginTop: 15 }}>{increase ? "Estimated monthly cost increase" : "Estimated monthly savings"}</div>
    </div>,
    { width: 1200, height: 630 },
  )
}
