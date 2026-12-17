import Decimal from "decimal.js"

export function reportAction(monthlySavingsUsd: string | null) {
  if (monthlySavingsUsd === null) return "review"
  const savings = new Decimal(monthlySavingsUsd)
  if (savings.lt(50)) return "price-alert"
  if (savings.gt(1000)) return "meterline-call"
  return "review"
}
