import { neon } from "@neondatabase/serverless"
import { createHmac } from "node:crypto"
import { isIP } from "node:net"

export const dailyCap = 5_000_000
export const intakeWindowMinutes = 5
// Reserve for maximum input, full context worth of reasoning, and maximum
// visible output at verified Standard text rates, plus headroom.
export const reservationMicros = 2_200_000

export function clientKey(request: Request, secret: string) {
  const address = process.env.VERCEL === "1" ? request.headers.get("x-vercel-forwarded-for")
    : process.env.NODE_ENV === "development" ? "127.0.0.1" : null
  if (!address || !isIP(address)) return null
  const normalized = isIP(address) === 6 ? new URL("http://[" + address + "]").hostname : address
  return createHmac("sha256", secret).update(normalized).digest("hex")
}

export function createBudget(databaseUrl: string) {
  const sql = () => neon(databaseUrl, { fetchOptions: { signal: AbortSignal.timeout(4500) } })
  return {
    async allowIp(client: string) {
      const rows = await sql()`
        INSERT INTO intake_rate (bucket, client, calls)
        VALUES (date_bin(make_interval(mins => ${intakeWindowMinutes}::integer), now(), timestamptz '2000-01-01 UTC'), ${client}, 1)
        ON CONFLICT (bucket, client) DO UPDATE SET calls = intake_rate.calls + 1
        WHERE intake_rate.calls < 4 RETURNING calls
      `
      return rows.length === 1
    },
    async reserve(id: string) {
      const rows = await sql()`
        WITH added AS (
          INSERT INTO intake_daily (day, micros)
          SELECT (now() AT TIME ZONE 'UTC')::date, ${reservationMicros}::integer
          WHERE (now() AT TIME ZONE 'UTC')::time < time '23:59:30'
          ON CONFLICT (day) DO UPDATE SET micros = intake_daily.micros + EXCLUDED.micros
          WHERE intake_daily.micros + EXCLUDED.micros <= ${dailyCap}
          RETURNING day
        )
        INSERT INTO intake_reservations (id, day, micros)
        SELECT ${id}::uuid, day, ${reservationMicros} FROM added RETURNING id
      `
      return rows.length === 1
    },
    async reconcile(id: string, confirmedMicros: number) {
      if (!Number.isSafeInteger(confirmedMicros) || confirmedMicros < 0 || confirmedMicros > reservationMicros) return
      await sql()`
        WITH confirmed AS (
          DELETE FROM intake_reservations WHERE id = ${id}::uuid RETURNING day, micros
        )
        UPDATE intake_daily SET micros = intake_daily.micros - confirmed.micros + ${confirmedMicros}
        FROM confirmed WHERE intake_daily.day = confirmed.day
      `
    },
  }
}

export function confirmedCost(usage: {
  promptTokenCount: number
  totalTokenCount: number
  candidatesTokenCount?: number
  thoughtsTokenCount?: number
} | undefined) {
  if (!usage || !usage.candidatesTokenCount) return null
  const { promptTokenCount, totalTokenCount, candidatesTokenCount, thoughtsTokenCount = 0 } = usage
  const output = totalTokenCount - promptTokenCount
  if (promptTokenCount <= 0 || output < candidatesTokenCount + thoughtsTokenCount) return null
  return Math.ceil(promptTokenCount * 0.25 + output * 1.5)
}
