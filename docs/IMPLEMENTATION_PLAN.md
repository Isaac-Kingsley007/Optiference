# Optiference implementation plan

Use the Credex assignment PDF as the product brief, root AGENTS.md for project and submission rules, and [COST_ENGINE.md](COST_ENGINE.md) for calculation decisions. No separate PRD is required. If a rule differs, follow the assignment for submission criteria and document the resolution. Keep the supplied PDF out of the public repository unless the owner chooses to publish it.

## How to work

Inspect actual progress before starting. The dates are targets in IST, not evidence of completed work. Start at the earliest unmet dependency. Use the existing root Next.js App Router project and pnpm. No src/ migration. Choose folders to fit the codebase. Preserve unrelated work. Prefer small vertical changes that a reviewer can run locally. Check boxes only after verification. After each milestone report what changed, commands and results, outstanding risks and the next task. Never substitute placeholder artefacts for verified work.

**Deadline is 21 December 2026 at 11:59 PM IST.** Target release on 20 December. Reserve the last day for submission. If the initial setup is unfinished on 16 December, fold it into the first session. Meaningful work on each date from 16 through 20 December provides five distinct commit days. Check actual dates in Git. Never backdate missing activity.

## Parallel work from the first session

- [x] Complete three customer conversations. Record each participant's approximate spend, direct quotes, biggest surprise and resulting product decisions.
- [ ] Confirm that all three conversations lasted 10–15 minutes and that permission to publish their direct quotes was obtained.
- [x] Supply actual build hours, interview notes, product changes and examples of AI use. Maintain BUILD_LOG.md, RETRO.md and TESTS.md.
- [x] Record six dated build-log entries. Git shows commits on five calendar dates from 15–20 December, including build-log work on 20 December.
- [x] Identify Neon, Resend, Vercel and Gemini configuration. Keep only placeholders in .env.example and flag integrations that still need production verification.

## Milestone 0 · Verify setup · 15–16 December

- [x] Inspect git status, package.json, framework guidance, pnpm lockfile and existing routes. Run the existing app.
- [x] Configure strict TypeScript, ESLint, Vitest and a production build. Provide pnpm lint, pnpm typecheck, pnpm test and pnpm build. Add a real first test such as rejecting out-of-range percentages.
- [x] Add .github/workflows/ci.yml on pushes to main. Use compatible Node and pnpm versions, frozen lockfile, lint, type-check and non-watch tests. Keep secrets unnecessary in CI.
- [x] Document setup, anonymous flow and the storage boundary in README.md, ARCHITECTURE.md and BUILD_LOG.md. Verify that Git ignores .env.local.

**Exit check** — A fresh install runs locally, scripts pass and CI configuration is present. Confirm remote checks separately after a push.

## Milestone 1 · Catalogue and cost engine · 16 December

- [x] Define shared workload, catalogue and result types. Validate data at ingestion. Establish stable IDs, versioned prices, task evidence, unknown-value handling and consistent USD units.
- [x] Implement the worked synthetic fixture from COST_ENGINE.md. Keep it in test data. Implement baseline, quality filters, single-model comparison, routing, caching, batch interaction, committed capacity and reconciliation.
- [x] Build the six-provider catalogue and document price sources, checked dates and task-specific quality evidence. Record genuine gaps, including DeepSeek's missing distinct mid-tier endpoint.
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
- [x] Deploy Optiference to Vercel. The live homepage returns HTTP 200 without authentication.
- [x] Verify anonymous report access in a fresh browser, missing IDs, public-field privacy and PNG previews against Neon in a local production build.
- [ ] Verify the production share link and preview use the live origin. Verify transactional delivery in an authorised inbox and confirm delivery works for visitors outside the sender account.

Local verification also covered lead deduplication, separate consent and X metadata. The Vercel deployment is [optiference.vercel.app](https://optiference.vercel.app/). The Resend test sender is limited to the account inbox. Delivery to visitors needs a verified sending domain or equivalent provider setup.

**Exit check** — A recipient can open the original snapshot after prices change. Public responses contain no private data. Confirm lead persistence, email receipt and preview independently.

## Milestone 5 · Release audit · 20 December

- [x] Verify green GitHub Actions on pushed main at `a01d77a` (frozen install, lint, type-check and tests). Recheck CI after any further push.
- [x] Run local lint, type-checking, tests and production build. The release check passed with 44 tests, one optional Neon test skipped and four existing lint warnings in a local automation hook.
- [x] Verify the two-workload manual calculation on the live site. Capture three screenshots and record a silent demo, linked from README.md.
- [ ] Verify the live production AI failure and exhausted-budget paths, email delivery and shared-report privacy. Confirm the public report and preview open while signed out.
- [x] Run mobile Lighthouse on the deployed homepage. On 21 December the scores were Performance 70, Accessibility 100 and Best Practices 100. Total Blocking Time was 2,400 ms.
- [ ] Raise mobile Performance to at least 85 and rerun Lighthouse. Accessibility and Best Practices already met their thresholds of 90 on the audited build.
- [ ] Spot-check official pricing and quality evidence before submission. The existing catalogue records its verification dates and known gaps.
- [x] Verify public GitHub repository visibility and confirm the README, three screenshots and demo video respond to unauthenticated requests.
- [x] Audit all 13 required root Markdown files against the required sections and word counts. The separate interview-permission and public-access checks remain open above.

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
