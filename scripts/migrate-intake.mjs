import { readFile } from "node:fs/promises"
import { neon } from "@neondatabase/serverless"

const url = process.env.DATABASE_URL
if (!url) throw new Error("Set DATABASE_URL in the server environment.")
const sql = neon(url)
const migration = await readFile(new URL("../db/migrations/001_intake.sql", import.meta.url), "utf8")
const statements = migration.split(";").map(statement => statement.trim()).filter(Boolean)
try {
  await sql.transaction(statements.map(statement => sql.query(statement)))
  console.log("Intake migration applied.")
} catch {
  process.exitCode = 1
  console.error("Could not apply intake migration. Verify database connectivity and role permissions.")
}
