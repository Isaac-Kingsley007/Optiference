# Optiference

Optiference is a free LLM inference cost estimator for engineers and founders. Enter one or more workloads to compare your current spend with model switching, caching, batching and routing while keeping your quality requirements visible.

[Open the live app](https://optiference.vercel.app/) · [Architecture](ARCHITECTURE.md) · [Test inventory](TESTS.md)

## Screenshots

| Landing page | Workload editor | Savings report |
| --- | --- | --- |
| ![Optiference landing page](docs/screenshots/landing.png) | ![Two sample workloads in the editor](docs/screenshots/workload-editor.png) | ![Monthly savings and contribution breakdown](docs/screenshots/savings-report.png) |

## Demo video

[Watch or download the silent Optiference walkthrough (WebM)](docs/optiference-demo.webm). The recording uses the live app and synthetic workloads to show manual entry and the savings report.

## Run locally

Use Node.js 22 and pnpm 12.29.0.

~~~powershell
pnpm install --frozen-lockfile
Copy-Item .env.example .env.local
pnpm dev
~~~

Open [http://localhost:3000](http://localhost:3000). The manual calculator works without credentials. To enable sharing, Gemini intake, or email, fill in the relevant settings below and apply both database migrations to your Neon database.

~~~powershell
node --env-file=.env.local scripts/migrate-intake.mjs
node --env-file=.env.local scripts/migrate-reports.mjs
~~~

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Server-only Neon Postgres connection string for shared counters, AI reservations, report snapshots and leads. |
| `INTAKE_IP_SECRET` | Random secret of at least 32 characters for hashing IPs. Use the same value on every app instance. |
| `GEMINI_API_KEY` | Dedicated Gemini key for optional workload extraction. |
| `GEMINI_PRICING_VALID_UNTIL` | Last UTC date on which the verified Gemini prices may be used for budget enforcement, in `YYYY-MM-DD` format. |
| `REPORT_SITE_URL` | Public HTTPS origin used for links in emails and previews. Use `http://localhost:3000` for local testing. |
| `RESEND_API_KEY` | Server-only sending key for report emails. |
| `REPORT_FROM_EMAIL` | Sender on a Resend-verified domain for visitor delivery. The Resend test sender delivers to the account owner's address. |

Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` before release.

## Deploy on Vercel

Import the GitHub repository as a Next.js project, apply both migrations to the target Neon database, and enter the server settings in the Vercel Production environment. Set `REPORT_SITE_URL` to the final HTTPS address and redeploy after changing environment variables. Test the manual flow, Gemini intake, a public report in a fresh browser, the link preview, and email receipt separately.

## Decisions

1. **Manual input remains available.** Token counts can be hard to gather, so the app offers Gemini as a shortcut. Users can edit extracted values and use the full calculator if AI is unavailable.
2. **Deterministic calculations own pricing and recommendations.** The engine uses published rates, quality constraints and decimal arithmetic. A synthetic regression test verifies that overlapping savings reconcile to the chosen scenario.
3. **Prefer conservative estimates when data is incomplete.** Unverified rates or capability limits can exclude an option, and caching needs a reuse projection. This can understate savings, but leaves the assumptions visible for review.
4. **Show Meterline separately.** Compare the fictional 20% whole-line list-price offer with the independent technical result, so users can see whether committed capacity would add any benefit.
5. **Share a public snapshot after consent.** Store an allowlisted copy so it survives price updates. Keep lead details and consent separate, and let users see results without giving an email address.

See [pricing sources](PRICING_SOURCES.md), [model quality tiers](MODEL_TIERS.md), and [the extraction prompt](PROMPTS.md).
