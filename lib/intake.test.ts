import { afterEach, describe, expect, it, vi } from "vitest"
import { optimiseWorkloads } from "./engine"
import { productionCatalogue } from "./engine/production-catalogue"
import { qualityLevels } from "./engine/schemas"
import { extractGemini } from "./gemini-intake"
import { extractionSchema, extractionToDrafts } from "./intake-schema"
import { confirmedCost, createBudget } from "./intake-budget"
import { draftsSchema, validateDraft } from "./workloads"
import { makeDraft } from "./workload-options"

const inputs = {
  provider: "anthropic", modelId: "claude-sonnet-5-5", monthlyRequests: "40000",
  averageInputTokens: "2000", averageOutputTokens: "300", task: "chat",
  quality: "good enough is fine", repeatedPrefixPercent: "10", delayTolerantPercent: "0",
}
const provided = Object.fromEntries(Object.entries(inputs).map(([key, value]) => [key, { source: "provided", value }]))
const valid = { workloads: [provided] }
afterEach(() => vi.unstubAllGlobals())

describe("workload intake", () => {
  it("restores two distinct workloads and rejects duplicate draft IDs or invalid percentages", () => {
    const drafts = [makeDraft(inputs), makeDraft({ ...inputs, task: "summarisation" })]
    expect(draftsSchema.parse(JSON.parse(JSON.stringify(drafts)))).toEqual(drafts)
    expect(draftsSchema.safeParse([drafts[0], drafts[0]]).success).toBe(false)
    expect(validateDraft(makeDraft({ ...inputs, repeatedPrefixPercent: "101" })).success).toBe(false)
  })

  it("keeps extracted missing and inferred values distinguishable", () => {
    const [draft] = extractionToDrafts({ workloads: [{ ...provided,
      monthlyRequests: { source: "inferred", value: "40000" }, averageInputTokens: { source: "missing", value: null },
    }] })
    expect(draft.status.monthlyRequests).toBe("inferred")
    expect(draft.status.averageInputTokens).toBe("missing")
    expect(draft.values.averageInputTokens).toBe("")
    expect(validateDraft(draft).success).toBe(false)
  })

  it("rejects unknown and inferred model IDs, invalid shares and malformed field shapes", () => {
    for (const override of [
      { modelId: { source: "provided", value: "invented" } },
      { modelId: { source: "inferred", value: inputs.modelId } },
      { delayTolerantPercent: { source: "provided", value: "200" } },
      { averageOutputTokens: { source: "missing", value: "0" } },
    ]) expect(extractionSchema.safeParse({ workloads: [{ ...provided, ...override }] }).success).toBe(false)
  })

  it("produces the same engine report for equivalent confirmed manual and extracted fields", () => {
    const [extracted] = extractionToDrafts(valid)
    const manual = { ...makeDraft(inputs), lineId: extracted.lineId }
    const run = (draft: typeof manual) => {
      const validated = validateDraft(draft)
      if (!validated.success) throw validated.error
      return optimiseWorkloads([validated.data], productionCatalogue)
    }
    expect(run(manual)).toEqual(run(extracted))
  })

  it("rejects malformed provider JSON and does not retry a timed-out call", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(Response.json({ candidates: [{
      finishReason: "STOP", content: { parts: [{ text: "not JSON" }] },
    }] })).mockRejectedValueOnce(new DOMException("timeout", "TimeoutError"))
    vi.stubGlobal("fetch", fetchMock)
    await expect(extractGemini("synthetic workload", "test")).rejects.toThrow(SyntaxError)
    await expect(extractGemini("synthetic workload", "test")).rejects.toMatchObject({ name: "TimeoutError" })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it("leaves a model blank unless the description names the extracted endpoint", async () => {
    vi.stubGlobal("fetch", vi.fn().mockImplementation(() => Promise.resolve(Response.json({
      candidates: [{ finishReason: "STOP", content: { parts: [{ text: JSON.stringify(valid) }] } }],
    }))))
    const named = await extractGemini("We use Claude Sonnet 5.5.", "test")
    expect(named.extracted.workloads[0].modelId.value).toBe(inputs.modelId)
    const ambiguous = await extractGemini("We use an Anthropic chatbot.", "test")
    expect(ambiguous.extracted.workloads[0].modelId).toEqual({ source: "missing", value: null })
  })

  it("sends Gemini the exact quality choices and accepts an unknown model left blank", async () => {
    const missing = { source: "missing", value: null }
    const output = { workloads: [{ ...provided, modelId: missing, quality: missing }] }
    const fetchMock = vi.fn().mockResolvedValue(Response.json({
      candidates: [{ finishReason: "STOP", content: { parts: [{ text: JSON.stringify(output) }] } }],
    }))
    vi.stubGlobal("fetch", fetchMock)
    const result = await extractGemini("We use an Anthropic model but the exact variant is unknown.", "test")
    const request = JSON.parse(fetchMock.mock.calls[0][1].body)
    expect(request.generationConfig.responseJsonSchema.properties.workloads.items.properties.quality.properties.value)
      .toEqual({ anyOf: [{ type: "string", enum: qualityLevels }, { type: "null" }] })
    expect(result.extracted).toEqual(output)
  })

  it("charges thought tokens and retains uncertain reservations", () => {
    expect(confirmedCost({ promptTokenCount: 3, candidatesTokenCount: 2, thoughtsTokenCount: 5, totalTokenCount: 10 })).toBe(12)
    expect(confirmedCost({ promptTokenCount: 3, candidatesTokenCount: 2, thoughtsTokenCount: 5, totalTokenCount: 5 })).toBeNull()
    expect(confirmedCost(undefined)).toBeNull()
  })
})

const testDatabase = process.env.INTAKE_TEST_DATABASE_URL
it.skipIf(!testDatabase)("enforces concurrent IP and budget caps in a migrated isolated Neon database", async () => {
  if (!testDatabase) throw new Error("Missing test database")
  const budget = createBudget(testDatabase)
  const client = crypto.randomUUID()
  const ids = Array.from({ length: 5 }, () => crypto.randomUUID())
  try {
    const ip = await Promise.all(ids.map(() => budget.allowIp(client)))
    expect(ip.filter(Boolean)).toHaveLength(4)
    const reserved = await Promise.all(ids.map(id => budget.reserve(id)))
    expect(reserved.filter(Boolean)).toHaveLength(2)
    expect(await budget.reserve(crypto.randomUUID())).toBe(false)
  } finally {
    await Promise.all(ids.map(id => budget.reconcile(id, 0)))
  }
}, 20_000)
