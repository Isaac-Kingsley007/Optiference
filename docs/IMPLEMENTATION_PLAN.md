# Optiference implementation plan

Use the Credex assignment PDF as the product brief, root AGENTS.md for project and submission rules, and [COST_ENGINE.md](COST_ENGINE.md) for calculation decisions. No separate PRD is required. If a rule differs, follow the assignment for submission criteria and document the resolution. Keep the supplied PDF out of the public repository unless the owner chooses to publish it.

## How to work

Inspect actual progress before starting. The dates are targets in IST, not evidence of completed work. Start at the earliest unmet dependency. Use the existing root Next.js App Router project and pnpm. No src/ migration. Choose folders to fit the codebase. Preserve unrelated work. Prefer small vertical changes that a reviewer can run locally. Check boxes only after verification. After each milestone report what changed, commands and results, outstanding risks and the next task. Never substitute placeholder artefacts for verified work.

**Deadline is 21 December 2026 at 11:59 PM IST.** Target release on 20 December. Reserve the last day for submission. If the initial setup is unfinished on 16 December, fold it into the first session. Meaningful work on each date from 16 through 20 December provides five distinct commit days. Check actual dates in Git. Never backdate missing activity.

## Parallel work from the first session

- [ ] Candidate schedules three 10–15 minute conversations with people who pay for LLM APIs. Aim to complete them before dashboard decisions are final. Ask about the last unexpected bill, the hardest usage number to obtain, evidence needed to switch and an unacceptable quality trade-off. Ask permission to publish anonymised quotes.
- [ ] Candidate supplies real hours, interview notes, surprises, actual product changes and examples of AI mistakes. Codex may organise verified notes. Leave missing facts flagged. Keep private notes outside public Git.
- [ ] After every session update BUILD_LOG.md in the exact AGENTS.md format. Include decisions, blockers and evidence. Track six dated entries, including zero hours and a reason for a real day off. Keep meaningful commits on at least five calendar days. Maintain TESTS.md and other documentation alongside code.
- [ ] Identify database, email sender, deployment and LLM configuration early. Use .env.example with names only. Keep credentials local or in deployment secrets. Use test doubles while credentials are unavailable. Flag untested live integrations.

## Milestone 0 · Verify setup · 15–16 December

- [ ] Inspect git status, package.json, framework guidance, pnpm lockfile and existing routes. Run the existing app. Do not recreate it.
- [x] Configure strict TypeScript, ESLint, Vitest and a production build. Provide pnpm lint, pnpm typecheck, pnpm test and pnpm build. Add a real first test such as rejecting out-of-range percentages.
- [x] Add .github/workflows/ci.yml on pushes to main. Use compatible Node and pnpm versions, frozen lockfile, lint, type-check and non-watch tests. Keep secrets unnecessary in CI.
- [ ] Start README.md, ARCHITECTURE.md and BUILD_LOG.md with verified information. Describe the anonymous flow and storage boundary. Check that .env.local is ignored.

**Exit check** — A fresh install runs locally, scripts pass and CI configuration is present. Confirm remote checks separately after a push.

## Milestone 1 · Catalogue and cost engine · 16 December

- [x] Define shared workload, catalogue and result types. Validate data at ingestion. Establish stable IDs, versioned prices, task evidence, unknown-value handling and consistent USD units.
- [x] Implement the worked synthetic fixture from COST_ENGINE.md. Keep it in test data. Implement baseline, quality filters, single-model comparison, routing, caching, batch interaction, committed capacity and reconciliation.
- [ ] Research current flagship, mid-tier and smallest offerings for OpenAI, Anthropic, Gemini, Mistral, DeepSeek and one hosted open-weight provider. Record official rates and dates in PRICING_SOURCES.md. Cover all six tasks in MODEL_TIERS.md with evidence per placement. Continue verification in parallel if needed. Flag gaps and never silently fill them.
- [x] Compare three qualifying alternatives per line when available. Provide plain reasons, exclusions, assumptions and an unchanged option. Write at least five engine tests including the overlapping-discount case.

**Exit check** — Running tests without API keys reproduces $1,600 current, $345 proposed and $15,060 annual savings. A failed quality requirement excludes the cheaper option. Production catalogue gaps remain visible until resolved.

## Milestone 2 · Entry and review · 17 December

- [x] Build a responsive landing page with a clear entry action and optional sample workload. Write LANDING_COPY.md. Require no account or email.
- [x] Ship manual entry end to end first. Add, edit, remove, persist, reload and clear lines. Include all model, request, token, task, quality, prefix and delay fields. Label averages and percentages. Validate before running the engine.
- [x] Add a server-only LLM parser with structured JSON, schema validation, timeout and clear errors. Mark inferred fields and preserve edits. Require review before calculation. Document prompts and actual experiments in PROMPTS.md.
- [x] Implement per-IP limits, bounded input and a shared atomic USD 5 daily ledger with pre-call reservations. The AI route requires a dedicated key and verified pricing configuration before any paid call. Manual mode remains available.
- [x] Test valid extraction, invalid model IDs, malformed JSON, timeout and cap exhaustion. Include at least two automated LLM output validation tests.

**Exit check** — A two-workload example survives reload. Both confirmed AI input and equivalent manual input yield identical results. With the key removed the manual path remains usable.

## Milestone 3 · Report and business logic · 18 December

- [x] Render current and optimised monthly bills, monthly and annual savings, per-line changes and reasons. Show up to three options with cost, quality and trade-offs. Explain fewer eligible options.
- [x] Chart incremental savings for switching, caching, batch and routing with a text equivalent. Separate Meterline's 20% list-price assumption. Show calculation steps, evidence links and dates, uncertainties and price increases. Include a way to revise inputs.
- [x] Test monthly technical savings at $49.99, $50, $1,000 and $1,000.01. Show report actions using independent technical savings before Meterline, with session-only interest for calls and price drops until real integrations are available.
- [x] Incorporate all three interview notes in CUSTOMER_CONVERSATIONS.md, GTM.md, UNIT_ECONOMICS.md and METRICS.md. Link supported decisions to evidence and clearly label estimates.

The three conversations inform the privacy disclosure, usage-based manual entry, and evidence required before recommending a model change. Contract value, conversion rates and outreach targets remain assumptions. Confirm permission to publish the direct quotes before submission.

**Exit check** — A mobile user can identify what to change, what it saves and the trade-off without entering an email. Chart values reconcile. Keyboard navigation works.

## Milestone 4 · Persistence, sharing and delivery · 19 December

- [x] Store versioned snapshots in Neon under random public IDs. Validate on the server, allowlist public fields and keep contacts and consent in separate tables.
- [x] Offer optional Resend delivery after results with company, role and spend band. Bound and throttle submissions, deduplicate delivery requests and keep price-alert consent separate.
- [x] Build anonymous report URLs, dynamic savings Open Graph images and X card tags. Disclose public model, volume and savings data before sharing.
- [ ] Deploy early enough to test a direct visit in a fresh browser. Verify links use the deployed origin. Handle missing IDs and inaccessible storage gracefully. Test real delivery to an authorised test inbox.

Local verification used the configured Neon database and a fresh Chrome profile. It covered anonymous report access, missing IDs, lead deduplication, separate consent, public-field privacy, X metadata and PNG previews. Deployed-origin verification and actual inbox delivery still require a configured site and Resend sender.

**Exit check** — A recipient can open the original snapshot after prices change. Public responses contain no private data. Confirm lead persistence, email receipt and preview independently.

## Milestone 5 · Release audit · 20 December

- [ ] Run a clean frozen install, lint, type-check, tests and production build. Require at least eight automated tests including five engine and two output validation tests. Verify the latest main commit has green GitHub Actions checks.
- [ ] Check all six features against the PDF. Test multiple workloads, AI failure, privacy, exhausted budget, email and sharing on the live site. Run mobile Lighthouse on the deployment. Minimums are Performance 85, Accessibility 90 and Best Practices 90. Record actual scores.
- [ ] Recheck pricing and tier sources. Confirm public repository and deployment open while signed out. Remove secrets, stale examples and placeholders. Record the demo and capture at least three screenshots.
- [ ] Complete the following root Markdown audit. Cross-check exact formats and all prompts in AGENTS.md and the PDF. Count words per required section.

| Root file | Release evidence |
|---|---|
| README.md | 2–3 sentence overview, live URL, 3+ screenshots, demo, setup, environment, deployment and five Decisions |
| ARCHITECTURE.md | Diagram, data flow, stack, AI cost and latency bounds, scaling to 10,000 reports/day |
| BUILD_LOG.md | Six honest dated entries matching required labels and Git history |
| RETRO.md | Five authentic answers of 150–400 words each, including Codex use, actual error and five self-ratings |
| TESTS.md | Every automated test with file, coverage and run instructions |
| PRICING_SOURCES.md | All rates, official URLs, actual dates and specified provider format |
| MODEL_TIERS.md | Each task placement supported and judgement explained |
| PROMPTS.md | Full prompts, schema, reasoning and failed iterations |
| GTM.md | 300–700 words, first 100 users in 30 days, channels and targets |
| UNIT_ECONOMICS.md | 300–700 words, margin, CAC, conversion math and $1M ARR in 18 months |
| CUSTOMER_CONVERSATIONS.md | Three real conversations, 150–300 words each, 3+ quotes each and resulting changes |
| LANDING_COPY.md | Headline ≤10 words, subheadline ≤25, CTA, labelled social proof and five FAQs including privacy and accuracy |
| METRICS.md | 200–500 words, North Star, three drivers, first events and a pivot threshold |

**Exit check** — Record pass, fail or unverified against each item. Stop optional work if any mandatory check remains open. A CSV import is optional only after the complete MVP passes.

## Submission · 21 December

Review the live URL, public repo, demo, form access and latest CI status early. Count distinct commit dates inside the assignment window. The candidate submits one Google Form response before 11:59 PM IST and keeps the confirmation. Codex should report blockers and never claim submission without evidence.
