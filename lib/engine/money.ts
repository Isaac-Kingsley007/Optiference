import Decimal from "decimal.js"

// All bounded monetary calculations terminate within this precision. Only ratios
// used for reporting percentages can repeat.
export const DecimalValue = Decimal.clone({ precision: 80 })
export type Value = Decimal
export const zero = new DecimalValue(0)
export const one = new DecimalValue(1)
export const fraction = (percent: number) => new DecimalValue(percent).div(100)
export const perMillion = (tokens: Value, rate: number) => tokens.mul(rate).div(1_000_000)
export const sum = (values: readonly Value[]) => values.reduce((total, value) => total.plus(value), zero)
export const serial = (value: Value) => value.toFixed()

