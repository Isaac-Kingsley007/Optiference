import { expect, it } from "vitest"
import { reportAction } from "./report-actions"

it.each([
  ["49.99", "price-alert"], ["50", "review"], ["1000", "review"], ["1000.01", "meterline-call"],
  ["0", "price-alert"], ["-10", "price-alert"], [null, "review"],
  ["49.999", "price-alert"], ["1000.001", "meterline-call"],
])("chooses the report action for %s in unrounded monthly technical savings", (amount, action) => {
  expect(reportAction(amount)).toBe(action)
})
