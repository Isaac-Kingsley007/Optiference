import { z } from "zod"
import { workloadSchema } from "./engine/schemas"
import { productionCatalogue } from "./engine/production-catalogue"

export const fields = ["provider", "modelId", "monthlyRequests", "averageInputTokens", "averageOutputTokens", "task", "quality", "repeatedPrefixPercent", "delayTolerantPercent"] as const
export const numericFields = ["monthlyRequests", "averageInputTokens", "averageOutputTokens", "repeatedPrefixPercent", "delayTolerantPercent"] as const
export const maxLines = 12
const field = z.enum(fields)
const valuesSchema = z.record(field, z.string().max(120))
const statusSchema = z.partialRecord(field, z.enum(["provided", "inferred", "missing"]))
export const draftSchema = z.strictObject({ lineId: z.uuid(), values: valuesSchema, status: statusSchema })
export const draftsSchema = z.array(draftSchema).min(1).max(maxLines).refine(lines => new Set(lines.map(line => line.lineId)).size === lines.length)
export type Draft = z.infer<typeof draftSchema>
export type Field = typeof fields[number]
export const models = [...productionCatalogue.entries.values()].map(({ model }) => model).filter(model => model.status !== "unavailable")

export function makeDraft(values: Partial<Draft["values"]> = {}): Draft {
  return {
    lineId: crypto.randomUUID(),
    values: { provider: "", modelId: "", monthlyRequests: "", averageInputTokens: "", averageOutputTokens: "",
      task: "", quality: "", repeatedPrefixPercent: "0", delayTolerantPercent: "0", ...values },
    status: {},
  }
}

export function validateDraft(draft: Draft) {
  const { values } = draft
  const numbers = Object.fromEntries(numericFields.map(key => [key, values[key].trim() === "" ? undefined : Number(values[key])]))
  return workloadSchema.superRefine((line, context) => {
    if (!models.some(model => model.provider === line.provider && model.modelId === line.modelId)) {
      context.addIssue({ code: "custom", path: ["modelId"], message: "Choose a model from this provider." })
    }
  }).safeParse({ ...values, ...numbers, lineId: draft.lineId })
}

