import { z } from "zod"
import { workloadSchema } from "./engine/schemas"
import { fields, maxLines, models, numericFields, type Draft } from "./workload-options"

const field = z.enum(fields)
const valuesSchema = z.record(field, z.string().max(120))
const statusSchema = z.partialRecord(field, z.enum(["provided", "inferred", "missing"]))
export const draftSchema = z.strictObject({ lineId: z.uuid(), values: valuesSchema, status: statusSchema })
export const draftsSchema = z.array(draftSchema).min(1).max(maxLines).refine(lines => new Set(lines.map(line => line.lineId)).size === lines.length)

export function validateDraft(draft: Draft) {
  const { values } = draft
  const numbers = Object.fromEntries(numericFields.map(key => [key, values[key].trim() === "" ? undefined : Number(values[key])]))
  return workloadSchema.superRefine((line, context) => {
    if (!models.some(model => model.provider === line.provider && model.modelId === line.modelId)) {
      context.addIssue({ code: "custom", path: ["modelId"], message: "Choose a model from this provider." })
    }
  }).safeParse({ ...values, ...numbers, lineId: draft.lineId })
}

