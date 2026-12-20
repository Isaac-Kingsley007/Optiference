# Automated tests

Run the Phase 1 suite with `pnpm test` from the repository root. To run this file directly, use `pnpm exec vitest run lib/engine/engine.test.ts`. The suite runs without service credentials or network access.

The first section lists cases in [lib/engine/engine.test.ts](lib/engine/engine.test.ts). Synthetic rates live in [lib/engine/fixtures.ts](lib/engine/fixtures.ts).

| Test | Coverage |
|---|---|
| Reproduces the worked fixture and attributes only incremental savings | $1,600 baseline, $500 replacement list price, $440 cache-only stage, $345 winner, $15,060 annual savings, zero extra Meterline savings, weaker candidate exclusion and JSON validation. |
| Captures the actual regression input and report excerpt as JSON | Compares the calculated report excerpt to the checked-in [example](docs/engine-example.json). |
| Requires frontier quality and keeps an already efficient eligible model | The higher floor filters both cheaper models and leaves technical savings at zero. |
| Reports a quality-driven upgrade as a negative saving and suppresses unresolved combined savings | Signed switching contribution, quality-unresolved status and a complete baseline with no misleading total. |
| Returns an unpriced line and suppresses aggregate amounts when required baseline rates are unknown | Missing input rate blocks the overall comparison while the other line still calculates. |
| Prices the entire request above a threshold, preserves decimals and calculates annual expenditure | Inclusive boundary, costs above and at the boundary, and exact annual calculation. |
| Weights peak traffic, reports unknown timing as a range and withholds unknown-timing replacements | Weighted rates, all-peak rate, unknown range and lower bound, provisional time-priced replacement. |
| Blocks insufficient evidence, provisional matches, preview endpoints and over-limit models | Evidence and token filters, plus the user-confirmed workload validation path. |
| Keeps a weighted route distinct from a full replacement and requires confirmation for primary routing | $1,325 routed list price, exact 75/25 split and separate full-switch savings. |
| Accounts for cache writes, provider blocks and the minimum prefix | Bundled writes, below/at/above minimum, block rounding and rejection of expensive or zero-hit caching. |
| Prices the documented Gemini 4 trailing window as ordinary input | Verifies the discounted prefix and cost using the production rule. |
| Charges explicit storage and never assumes an already warm pool | Cumulative retention, an ordinary cold miss and rejection of missing storage input or rates. |
| Splits only delay-tolerant traffic and applies batch with cache only when jointly priced | Zero, half and full batch share, combination pricing and rejection of an overlong window. |
| Applies Meterline separately, comparing its whole-line list offer to the technical plan | The offer beats $900 but adds nothing to $740. |
| Can select a different allocation for the hypothetical capacity offer | Independent and committed scenarios can use different models. |
| Handles a verified zero-cost baseline without dividing by zero | Explicit free rates and an unavailable savings percentage. |
| Conserves traffic and reconciles exact monthly totals over independent workloads | Fractional token averages, exact aggregate currency, request totals and savings reconciliation. |
| Breaks equal-cost ties predictably, does not mutate inputs and keeps serialized snapshots stable | Ranking across catalogue order, a frozen input and a snapshot that survives a later price change. |
| Rejects invalid workloads, duplicate line IDs, unknown models and bad assumption references | Bounds, non-finite values, invalid provider/model pair, workload identity and routing validation. |
| Withholds the current model from recommendations when its evidence is only provisional | Retains its list-price reference and admits it after workload validation is confirmed. |

The cases in [lib/engine/catalogue.test.ts](lib/engine/catalogue.test.ts) also run as the first step of the production build.

| Test | Coverage |
|---|---|
| Rejects invalid catalogue IDs, missing joins, invalid rates and conflicting price bands | Duplicate keys, missing price and quality, inconsistent identity, negative rates and malformed thresholds. |
| Loads all production datasets, keeps known gaps and resolves an actual researched pricing threshold | 21 joined endpoints, explicit DeepSeek tier gap and GPT-6 Luna's short/long context boundary. |

For static and build checks run `pnpm lint`, `pnpm typecheck` and `pnpm build`.

[lib/report-actions.test.ts](lib/report-actions.test.ts) checks the report action at $49.99, $50, $1,000 and $1,000.01, below-cent precision near the thresholds, zero or negative savings and unresolved totals. Run it with `pnpm exec vitest run lib/report-actions.test.ts`.

[lib/public-report.test.ts](lib/public-report.test.ts) checks that a snapshot preserves calculated totals, omits private data, discards unknown fields on read, rejects unsupported versions and requires a random UUID format. Run it with `pnpm exec vitest run lib/public-report.test.ts`.

[lib/report-delivery.test.ts](lib/report-delivery.test.ts) checks that lead capture works with email disabled, that an unconfirmed send can retry with the same provider key, and that an accepted email is not sent a second time. Run it with `pnpm exec vitest run lib/report-delivery.test.ts`.

The cases in [lib/intake.test.ts](lib/intake.test.ts) verify two-line draft JSON restoration, duplicate IDs and invalid shares, inferred and missing fields, invalid extracted IDs and field shapes, equivalence of manual and AI calculations, malformed Gemini JSON, timeout without retry, withholding an unmentioned model, and confirmed or uncertain billing metadata.

The same file also contains an opt-in concurrent Postgres test. Apply the intake migration to an isolated Neon test database, set INTAKE_TEST_DATABASE_URL for the test process, and run `pnpm exec vitest run lib/intake.test.ts`. It verifies the four-request IP limit and two simultaneous $2.20 reservations under the $5 ceiling. It releases its own reservations afterward. The default CI suite skips this test and uses no real keys.

The intake suite also checks that the Gemini request schema uses the same quality choices as the manual editor and accepts a response with the model and quality left blank.

