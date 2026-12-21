import { z } from "zod"
import { workloadSchema } from "./engine/schemas"
import { fields, makeDraft, models, numericFields, type Draft, type Field } from "./workload-options"

export const maxExtractedLines = 4
const evidence = z.discriminatedUnion("source", [
  z.strictObject({ source: z.literal("missing"), value: z.null() }),
  z.strictObject({ source: z.enum(["provided", "inferred"]), value: z.string().min(1).max(120) }),
])
export const extractionSchema = z.strictObject({
  workloads: z.array(z.record(z.enum(fields), evidence)).min(1).max(maxExtractedLines),
}).superRefine(({ workloads }, context) => {
  for (const [index, line] of workloads.entries()) {
    for (const key of fields) {
      const { value } = line[key]
      if (value === null) continue
      const input = (numericFields as readonly Field[]).includes(key) ? (value.trim() ? Number(value) : NaN) : value
      if (!workloadSchema.shape[key].safeParse(input).success) {
        context.addIssue({ code: "custom", path: ["workloads", index, key], message: "Invalid extracted field" })
      }
    }
    if (line.modelId.value !== null && (line.modelId.source !== "provided" ||
      !models.some(model => model.modelId === line.modelId.value && model.provider === line.provider.value))) {
      context.addIssue({ code: "custom", path: ["workloads", index, "modelId"], message: "Unrecognised or ambiguous model" })
    }
  }
})

export function extractionToDrafts(payload: unknown): Draft[] {
  return extractionSchema.parse(payload).workloads.map(line => {
    const draft = makeDraft()
    for (const key of fields) {
      draft.values[key] = line[key].value ?? ""
      draft.status[key] = line[key].source
    }
    return draft
  })
}
