import { readFile } from "node:fs/promises"
import { neon } from "@neondatabase/serverless"

if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL in the server environment.")
const sql = neon(process.env.DATABASE_URL)
const migration = await readFile(new URL("../db/migrations/002_reports.sql", import.meta.url), "utf8")
try {
  await sql.transaction(migration.split(";").map(statement => statement.trim()).filter(Boolean).map(statement => sql.query(statement)))
  console.log("Report migration applied.")
} catch {
  process.exitCode = 1
  console.error("Could not apply report migration. Verify connectivity and role permissions.")
}
