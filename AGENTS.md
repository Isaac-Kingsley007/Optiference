<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->


# Optiference | Instructions for Codex

## Mission and scope

Build a free, mobile-friendly LLM cost optimiser for engineers and founders paying for inference. A visitor should be able to describe several workloads, check the assumptions, see a credible monthly bill and decide which change to try first. Meterline is the fictional committed-capacity and routing vendor in the Credex Round 1 brief. Show independent savings separately from its offer. This is an advisory tool. Never change a visitor's infrastructure or request their API keys.

The candidate owns the code and may use it in a portfolio. The target is a public GitHub repository and live deployment by **21 December 2026, 11:59 PM IST**. Aim to finish on 20 December. The first review is automated. Missing deliverables or incorrect formats can disqualify the submission.

## Working agreement

- Inspect the current branch, git status, package scripts, lockfile, existing instructions and relevant code before editing. Preserve user changes and any generated Next.js guidance. Consult local framework documentation for the installed version where available.
- Use the existing root-level Next.js App Router project with TypeScript, pnpm and Tailwind. Keep app/ at the root without introducing src/ or scaffolding a second project. Respect existing aliases and conventions.
- Layout is flexible. Possible locations include components/ for UI, lib/engine/ for pure calculations, data/ for a versioned catalogue, lib/ for adapters and tests/ or colocated tests. Organise by responsibility. Skip unused folders. Only the submission paths below are fixed.
- Read docs/PRD.md, docs/COST_ENGINE.md and docs/IMPLEMENTATION_PLAN.md if present. They are optional working notes. Keep the assignment constraints here intact. For ordinary ambiguities choose a reasonable assumption, explain it and record it in BUILD_LOG.md. Do not contact the evaluator for clarification.
- Work on the requested milestone in small, reviewable changes. Avoid generating the whole project in one pass. For each change, explain the decision, implement it, test it and update affected documentation. Finish with changed files, checks actually run, failures or missing credentials and the next step. Make the code easy for the candidate to explain in a walkthrough.
- Prefer Zod, Vitest, Supabase Postgres, a server-side Gemini adapter, Resend and Vercel unless the repository or candidate indicates otherwise. These are implementation choices. Prefer existing dependencies and accessible primitives. No website builders, prebuilt dashboard templates, private dependencies or closed-source libraries. Tailwind, shadcn/ui, MUI and Mantine are allowed.
- Never fabricate activity, research, quotations, dates, test outcomes or personal reflections. Use actual Git history. Keep candidate-supplied facts distinct from proposals. Flag missing evidence and continue independent work.

## Suggested sequence

1. Verify the scaffold, configure scripts and CI, start the build log, document the design and prompt the candidate to arrange three interviews.
2. Verify the model catalogue, implement a pure cost engine and cover it with tests before connecting UI.
3. Build the manual flow first, then AI extraction, review and fallback.
4. Render the report with comparisons, savings attribution and calls to action.
5. Integrate storage, email, abuse controls, public links and previews. Test the deployed flow.
6. Audit documentation, mobile performance, demo, CI and submission links. Update business documents as interviews happen throughout the build.

## Six required product features

### 1. Workload editor

Allow adding, editing and removing multiple independent workload lines. No login. Persist draft form state across reloads, provide a reset and validate restored values. Never require email before results.

For each line collect provider and model, monthly requests, average input and output tokens per request, task, required quality, repeated input prefix percentage and percentage of requests that can wait up to 24 hours. Explain units. Bound counts and lengths, reject invalid or non-finite values and constrain shares to 0–100%. Convert percentages to fractions once at the engine boundary.

- Tasks are chat, classification/extraction, summarisation, code generation, RAG/Q&A and agentic/multi-step.
- Quality choices are “must stay frontier”, “good enough is fine” and “cheapest that works”. Document the minimum eligible tier for each choice per task.
- Cover current OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek and at least one hosted open-weight offering such as Llama via Groq or Together. Include flagship, mid-tier and smallest models for each provider. Verify availability during submission week. Flag genuine catalogue gaps instead of inventing model names.
- Prefer versioned typed data with stable IDs, provider, model, per-million USD input/output prices, context and output limits, pricing thresholds, cache and batch rules, evidence URLs, checked dates and per-task tiers. Distinguish unavailable, unknown and zero. Keep sources and runtime data consistent.

### 2. Plain-English intake

Use an actual LLM on the server to turn free text into one or more editable lines. Require structured JSON and validate against a schema including catalogue IDs, enums, ranges and maximum array size. Treat text as untrusted data. Do not give the parser tools or access to secrets. Explicitly distinguish stated values, estimates and missing fields. Never silently choose an ambiguous model.

Show inferred fields visibly and accessibly. Require review and confirmation before calculating. On timeout, invalid output, missing key, provider error, rate limit or exhausted budget, explain briefly and preserve the manual workflow and existing edits. The calculator must work with AI disabled. Keep prompts, schema and failure examples in PROMPTS.md. No LLM may compute prices, assign runtime quality tiers, rank models or decide recommendations.

### 3. Deterministic cost engine

Use pure typed functions independent of React, networking and the database. Equal validated inputs, catalogue version and assumptions must yield equal results. Return per-line costs, ranked candidates, reasons, assumptions, exclusions, incremental savings and totals. Store a snapshot so later catalogue updates do not silently change a shared result.

For a simple flat price, let N be monthly requests, I and O average input/output tokens, and Pi and Po USD per million tokens.

    monthly USD = N × (I × Pi + O × Po) / 1,000,000
    annual savings = 12 × (current monthly USD − proposed monthly USD)

Apply real provider price thresholds where relevant. Use decimal-safe arithmetic or controlled precision. Round only for display. Avoid division by zero. Label estimates, especially token counts assumed constant across models.

Evaluate alternatives per line against the same baseline.

1. Calculate the current published cost. Keep unchanged service as an option. Document assumptions about existing discounts.
2. Filter by task-specific quality, context, output and other known constraints. Compare eligible replacements by workload cost with stable tie-breaking. Show the cheapest qualifying model. Explain limitations of benchmarks and suggest workload testing before migration.
3. Compare full replacement with routing a stated, justified share of easy traffic to a smaller suitable model while keeping the rest on the current model. Weight the two costs by their respective traffic shares. Respect quality constraints. Never count full replacement and routing on the same requests.
4. Reprice repeated prefix tokens on the actual selected model for each traffic segment. Account for cache write, read, minimum prefix, expiry, expected hits and storage charges where applicable. Keep non-repeated tokens and output at applicable rates. A repeated prefix alone does not guarantee hits.
5. Apply actual batch rates only to eligible delay-tolerant traffic. Combine cache and batch only where official terms support it. Otherwise compare mutually exclusive options on overlapping requests. State overlap assumptions. Never treat missing prices as free.
6. Show Meterline separately as an assumed flat 20% off eligible list price. Compare the committed price with the applicable alternative for the same traffic. Avoid stacking unsupported discounts. Explain the eligible base, incremental benefit and total with and without the offer.

Compare valid scenarios, retain the lowest credible cost including doing nothing and explain the order used. Attribute savings by subtracting consecutive repriced subtotals along the winning path. Show zero for unused levers. The sum of incremental savings must equal baseline minus final cost before display rounding. Never sum independent what-if savings. For example, a synthetic $100 baseline replaced by a $60 model and then reduced to $54 by caching saves $40 plus $6. Any cache estimate on the discarded model is irrelevant.

### 4. Report

- Emphasise current and optimised monthly spend, monthly savings and annual savings. Show per-line current model and cost, recommended change, savings and a one-sentence rationale.
- Compare the top three models per line by price, quality tier and trade-off. If fewer qualify, explain why and clearly mark any ineligible comparisons. Never misrepresent a weaker model as meeting the requirement.
- Chart incremental contributions from downgrade, caching, batching and routing with a text or table equivalent. Display the Meterline assumption separately. Expose calculation steps, sources and assumptions.
- For savings over $1,000/month feature a prominent Meterline call invitation. Under $50/month or for an already efficient setup, acknowledge limited savings and offer “Tell me when prices drop for my stack” signup. For intermediate savings use the normal report CTA. Document which savings figure drives thresholds. Use an honest signup if no booking integration exists.
- Design for screenshots, mobile, keyboard navigation, labelled controls, visible focus, legible contrast and helpful loading, error and empty states.

### 5. Lead capture, email and cost safety

After showing results, offer email delivery. Collect email plus optional company, role and monthly LLM spend band. Persist leads in a real backend and send a transactional email containing the report link. Separate report delivery from alert consent. Handle duplicate submissions and delivery failures honestly.

- Apply server-side per-IP rate limits and maximum input lengths to both lead and LLM endpoints. Use trusted deployment IP information and shared persistent counters across serverless instances. Bound request bytes, workload count, output tokens, execution time and retries.
- **Hard ceiling of USD 5 per day on the application's LLM key across all visitors.** Use an isolated key and shared atomic daily budget. Reserve a conservative upper bound for every billable call before sending it, including any retries and billable reasoning tokens. Use verified rates, a documented reset timezone and a safety margin. Reconcile only confirmed usage. Retain reservations for uncertain charges. If pricing, accounting or reservation fails, disable AI and keep manual mode available. Test concurrent requests near the cap. Per-IP limits alone are insufficient.
- Keep credentials server-only. Ignore local env files, commit an example with placeholders and never expose secrets in logs, screenshots, prompt examples, client bundles or public responses. Enforce database access controls. Avoid logging raw descriptions or contact details. Document controls and cap behaviour.

### 6. Shareable results

Give each report a unique, hard-to-guess public URL accessible without login. Explain that anyone with the link can see models, volumes and savings. Use an explicit public field allowlist. Exclude email, company, raw prompts, private notes and lead identifiers from rendered HTML, APIs, metadata and previews. Generate a dynamic Open Graph image with the savings amount and Twitter/X card tags. Test a direct visit in a fresh browser and handle missing reports safely.

## Submission contract

All 13 files below must be plain Markdown at the repository root with these exact names. Additional planning files may live elsewhere. Check content as well as existence. Never submit empty stubs.

1. **README.md** — 2–3 sentences on the product and audience, live URL, 3+ screenshots, demo video link, install/local run/deploy instructions and environment variables. Include a “Decisions” section with five actual trade-offs and reasons.
2. **ARCHITECTURE.md** — Mermaid system diagram, plain-English input through final report, stack rationale, bounded LLM cost and latency, and concrete changes for 10,000 reports/day.
3. **BUILD_LOG.md** — Six dated entries using the exact template below. Check against Git history. Record actual hours provided by the candidate. For a day off use 0 hours and a one-line reason.
4. **RETRO.md** — Five answers of 150–400 words **each**. Cover the hardest bug with suspicions, attempts and fix, a reversed decision and trigger, a real prompt-breaking input and prompt evolution, AI coding tools used including Codex, delegated work, trust limits and an actual caught error, then separate 1–10 self-ratings with a sentence each for discipline, code quality, design sense, problem-solving and product thinking. Obtain the candidate's real experiences.
5. **TESTS.md** — Inventory every automated test with file, coverage and run command. Keep this synchronised with the suite.
6. **PRICING_SOURCES.md** — Every price, official URL and actual verification date grouped by provider. Use the format below and extend it for batch, thresholds and other charges.
7. **MODEL_TIERS.md** — Task-specific tiers with a public benchmark, leaderboard or provider documentation link for every placement. Explain judgement calls and evidence gaps.
8. **PROMPTS.md** — Full prompts and output schema, design rationale, failed experiments and changes. Redact secrets and private data.
9. **GTM.md** — 300–700 words. Exact job title and company stage, triggering event and search query, named communities, newsletters, Discord servers or X lists, a concrete zero-paid-budget plan for 100 users in 30 days, one Meterline-exclusive channel and week-one targets.
10. **UNIT_ECONOMICS.md** — 300–700 words. Show contract size, margin and customer value assumptions, CAC by channel including time costs, break-even report-to-call and call-to-paid rates and the math required to reach $1M ARR in 18 months. Distinguish assumptions from measured data.
11. **CUSTOMER_CONVERSATIONS.md** — Three genuine 10–15 minute conversations with developers, founders or engineering leads who pay for LLM APIs. Write 150–300 words per conversation with name or initials, role, company stage, approximate monthly spend, 3+ direct quotes, biggest surprise and resulting product change. Obtain permission for public quotes and prefer initials. Only use authentic notes supplied by the candidate. Missing interviews are a submission blocker.
12. **LANDING_COPY.md** — Hero headline ≤10 words, subheadline ≤25 words, primary CTA, social proof clearly labelled if mocked, and five genuine FAQs including “Is my data stored?” and “How accurate is this?”
13. **METRICS.md** — 200–500 words. One North Star metric and why, three contributing inputs, first instrumentation and a numerical threshold for changing direction. Reflect occasional use and lead generation rather than DAU.

### BUILD_LOG.md template

```markdown
## Day 1 — YYYY-MM-DD
**Hours worked:** X
**Shipped today:** ...
**Learned:** ...
**Stuck on:** ...
**Tomorrow:** ...
```

Repeat for Days 2–6 with real dates. Do not backdate commits or invent hours.

### PRICING_SOURCES.md template

```markdown
## Anthropic
- <model>: input $X / output $Y per 1M tokens — <pricing URL> — checked YYYY-MM-DD
- Prompt caching: write $X / read $Y per 1M tokens — <URL> — checked YYYY-MM-DD
```

## Verification and release

- Commit meaningful work on at least five distinct calendar days within the six-day build window. Prefer Conventional Commits such as `fix: preserve manual workload when intake validation fails`. Avoid filler commits. Check dates with `git log --pretty=format:"%ad" --date=short | sort -u` and count only those in the window.
- Add **.github/workflows/ci.yml** to run lint, TypeScript checking and automated tests on every push to main. Use the compatible pnpm version and frozen lockfile. Keep tests independent of real API keys. Latest main commit must have green checks.
- Minimum eight automated tests including at least five engine tests and two LLM validation tests. Include a proof against double-counting. Suggested cases include baseline arithmetic, quality exclusions, cache writes and reads, partial batch, weighted routing, overlapping levers, commitment, no savings, malformed JSON, invalid model or share, valid inferred fields, concurrent cap and privacy regression.
- Provide scripts for `pnpm lint`, `pnpm typecheck`, `pnpm test` (non-watch) and `pnpm build` or use equivalent existing commands. Run relevant checks during development and all before release. Fix failures and report anything unverified.
- On the deployed mobile URL verify Lighthouse Performance ≥85, Accessibility ≥90 and Best Practices ≥90. Check anonymous manual and AI paths, reload, multiple lines, provider failure, lead delivery, public link, preview and privacy. Verify screenshots and video links work without developer access.
- Only after all six features work consider optional CSV usage import, a tightly capped real prompt comparison, automatic price-change alerts, an embeddable script widget or a launch post/X thread. Any comparison uses the same global AI budget and never decides recommendations.
- Final audit weights out of 100 are entrepreneurial thinking 25, engineering 15, thinking 15, programming 15, AI judgement 10, engine quality 10 and discipline/effort 10.
- Prepare the public GitHub URL and reachable live URL for one Google Form response. Verify the 13 documents, CI path, exact formats, word counts, history and real evidence. Report outstanding gaps plainly. Leave submission to the candidate unless explicitly authorised.
