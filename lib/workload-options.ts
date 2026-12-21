import modelData from "../data/models.json"

export const providers = ["openai", "anthropic", "google", "mistral", "deepseek", "groq"] as const
export const tasks = ["chat", "classificationExtraction", "summarisation", "codeGeneration", "ragQA", "agenticMultiStep"] as const
export const qualityLevels = ["must stay frontier", "good enough is fine", "cheapest that works"] as const
export const fields = ["provider", "modelId", "monthlyRequests", "averageInputTokens", "averageOutputTokens", "task", "quality", "repeatedPrefixPercent", "delayTolerantPercent"] as const
export const numericFields = ["monthlyRequests", "averageInputTokens", "averageOutputTokens", "repeatedPrefixPercent", "delayTolerantPercent"] as const
export const maxLines = 12
export type Field = typeof fields[number]
export type Draft = {
  lineId: string
  values: Record<Field, string>
  status: Partial<Record<Field, "provided" | "inferred" | "missing">>
}

export const models = modelData.models.filter(model => model.status !== "unavailable")
  .map(({ provider, modelId, name }) => ({ provider, modelId, name }))

export function makeDraft(values: Partial<Draft["values"]> = {}): Draft {
  return {
    lineId: crypto.randomUUID(),
    values: { provider: "", modelId: "", monthlyRequests: "", averageInputTokens: "", averageOutputTokens: "",
      task: "", quality: "", repeatedPrefixPercent: "0", delayTolerantPercent: "0", ...values },
    status: {},
  }
}
