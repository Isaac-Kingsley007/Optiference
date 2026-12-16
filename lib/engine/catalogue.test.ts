import { describe, expect, it } from "vitest"
import { validateCatalogue } from "./catalogue"
import { fixtureData, fixtureRecord, rates, standardLine } from "./fixtures"
import { calculateCurrentExpenditure } from "./index"
import { productionCatalogue } from "./production-catalogue"

describe("catalogue", () => {
  it("rejects invalid catalogue IDs, missing joins, invalid rates and conflicting price bands", () => {
    const a = fixtureRecord("a", rates(10, 30), 3)
    const missingTier = fixtureData([a])
    missingTier.quality.models = []
    expect(() => validateCatalogue(missingTier)).toThrow()
    const missingJoin = fixtureData([a, fixtureRecord("b", rates(1, 1), 2)])
    missingJoin.pricing.prices.pop()
    expect(() => validateCatalogue(missingJoin)).toThrow(/Missing pricing/)
    expect(() => validateCatalogue(fixtureData([a, a]))).toThrow(/Duplicate/)
    a.model.modelId = "mismatch"
    expect(() => validateCatalogue(fixtureData([a]))).toThrow(/provider:modelId/)
    a.model.modelId = "a"
    a.pricing.bands[0].standard.input = -1
    expect(() => validateCatalogue(fixtureData([a]))).toThrow()
    a.pricing.bands[0].standard.input = 10
    a.pricing.bands.push({ condition: { type: "inputTokens", maxInclusive: 42 }, standard: rates(2, 2), batch: null })
    expect(() => validateCatalogue(fixtureData([a]))).toThrow(/overlap/)
  })

  it("loads all production datasets, keeps known gaps and resolves an actual researched pricing threshold", () => {
    expect(productionCatalogue.entries.size).toBe(21)
    expect(productionCatalogue.warnings).toContain("DeepSeek has no distinct mid-tier endpoint in this catalogue.")
    const input = {
      ...standardLine, modelId: "gpt-6-luna", monthlyRequests: 1,
      averageInputTokens: 272000, averageOutputTokens: 100,
    }
    expect(calculateCurrentExpenditure(input, productionCatalogue).expenditure?.monthlyUsd).toBe("0.02725")
    expect(calculateCurrentExpenditure({ ...input, averageInputTokens: 272001 }, productionCatalogue)
      .expenditure?.monthlyUsd).toBe("0.0544752")
  })
})
