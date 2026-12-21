# Optiference architecture

Optiference estimates text inference expenditure from workload measurements and a versioned catalogue. The Phase 1 engine lives in the existing root Next.js package and runs without an app, database or API key.

## Phase 1 data flow

~~~mermaid
flowchart LR
    Workloads["Workload JSON and assumptions"] --> Input["Zod input validation"]
    Research["Model, price and task tier JSON"] --> Catalogue["Catalogue schema validation and key joins"]
    Catalogue --> Baseline["List-price baseline and eligibility"]
    Input --> Baseline
    Baseline --> Scenarios["Price feasible allocations and request pools"]
    Scenarios --> Winner["Select independent plan and reconcile savings"]
    Scenarios --> Offer["Compare Meterline whole-line offer"]
    Winner --> Report["Versioned JSON result"]
    Offer --> Report
~~~

- **Catalogue.** Three local files hold endpoint metadata, pricing bands and task evidence. The loader checks record coverage, keys, rate ranges, source links, threshold coverage and cache rules. Missing values remain explicit. The test suite imports the production loader, so catalogue validation runs with the suite.
- **Inputs.** Pass up to 50 independent lines to `optimiseWorkloads(workloads, catalogue, assumptions)`. Workload fields and assumption values use percentages from 0 to 100. The engine converts them at the calculation boundary. `calculateCurrentExpenditure(workload, catalogue, assumptions)` returns the list-price breakdown without running scenario selection. Both APIs accept assumptions keyed by workload ID.
- **Calculation.** The engine prices whole requests using flat rates, average-input thresholds or an explicit DeepSeek peak traffic share. It considers retaining the current model, full switching and routing between eligible models. Each allocation compares ordinary, cache, partial batch and jointly priced cache plus batch pools. Savings follow successive subtotals on the winning allocation. Meterline's 20% offer is compared separately with that technical result.
- **Report.** The result uses decimal strings for costs and includes line and aggregate savings, up to three qualifying single models, provisional and ineligible comparisons, and a routing comparison where feasible. It also captures applied rates, source URLs, checked dates, traffic counts, assumptions and catalogue versions. Zod validates and copies the report for snapshotting.

TypeScript matches the App Router scaffold and keeps the data contracts explicit. Zod checks the shapes at runtime where JSON enters the engine. Decimal.js keeps currency arithmetic independent of JavaScript binary rounding. Vitest runs the deterministic engine and catalogue checks with fixture data and no credentials.

## Assumptions that affect recommendations

- Default text limits apply. The context check uses average input plus average output. Larger individual requests can still exceed limits. Gemini long decode would require a separate workload mode.
- If a tier requires workload validation or an endpoint is a preview, the user must confirm representative tests for that workload. The existing model still supplies a baseline when it cannot be recommended. Unknown prices or capability gaps can suppress combined savings.
- Unknown timing produces a range. Current-model comparisons use the lower endpoint as a conservative reference. Time-priced replacements need a peak traffic share to enter the ranking. Derive the share using the report's UTC schedule and actual request distribution. Cache and capacity discounts on an endpoint with unknown timing are withheld.
- Separate cache projections apply to standard and batch request pools. Supply hit and write shares that account for each TTL. Explicit storage uses projected cumulative prefix retention hours divided by requests in the pool. A billed write replaces the prefix's ordinary input charge. Each pool allows for at least one cold request.
- Gemini 4 keeps 2,050 trailing tokens at the corresponding ordinary input rate. Flash-Lite explicit cache savings require a verified prefix minimum. For Mistral, the provider's 24-hour batch timeout can expire unfinished jobs, so this snapshot leaves the completion window unverified. Exact Groq and DeepSeek cache minimums are absent from the snapshot.
- Routing uses a lower catalogue position as a proxy for a smaller model and also requires lower workload list cost. The initial 25% split is illustrative. The primary comparison requires confirmation that the user can identify easy requests. Mixing two models under the same workload assumptions often loses on price to a full switch.

See the [cost engine specification](docs/COST_ENGINE.md), [pricing sources](PRICING_SOURCES.md), [tier rationale](MODEL_TIERS.md) and [generated example](docs/engine-example.json).

## App integration

~~~mermaid
flowchart LR
    Description[Plain-English description] --> Intake[Next.js intake endpoint]
    Intake --> Guard[Neon IP counter and daily reservation]
    Guard --> Gemini[Gemini structured extraction]
    Gemini --> Validation[Validate output and label missing fields]
    Manual[Manual workload entry] --> Review[Editable workloads and user confirmation]
    Validation --> Review
    Intake -->|Unavailable or limited| Manual
    Review --> Engine[Deterministic cost engine]
    Engine --> Result[Browser savings report]
    Result -->|Explicit sharing consent| Save[Server validates and recalculates]
    Save --> Snapshot[(Neon public snapshot)]
    Snapshot --> Public[Anonymous report and social preview]
    Result -->|Optional delivery or interest| Contact[(Private lead and consent tables)]
    Contact -->|Report delivery only| Resend[Resend transactional email]
~~~

### Workload entry and AI intake

The editor starts with model labels and form options. On a fresh visit, validation code loads when the user submits the form or receives an AI response. For returning visitors it loads before restoring a saved draft. The pricing catalogue and cost engine load after workload validation, and the report view loads when results are ready.

The browser persists editable workload fields in localStorage. Both manual and extracted values pass through the same workload validation and deterministic engine. The server-only Gemini route streams at most 12,000 request bytes and extracts up to four lines from 2,500 characters. It requests structured JSON, checks the response against Zod and returns neutral errors. The Gemini request uses an eight-second timeout, one candidate, no retries, no tools and a 4,096 visible-output limit. Next.js hosts the browser view, API routes and Open Graph image route in one TypeScript application. Neon gives serverless instances a shared transactional store, and Resend provides transactional email with an idempotency key.

Neon shares the per-IP limit of four attempts per five-minute window and the daily budget between instances. On Vercel the endpoint uses the platform-provided client IP header and stores a keyed hash. Local development shares one IP bucket. The atomic reservation uses a conditional Postgres upsert and inserts its reservation ID in the same statement. It reserves $2.20 per call against $5 per UTC day, using the full published input and output limits, a full context worth of reasoning, and headroom. Confirmed metadata reconciles at $0.25 input and $1.50 output per million tokens, including thinking. Uncertain charges keep the reservation. At the end of the UTC day the endpoint blocks new reservations for 30 seconds to allow in-flight calls to finish before reset.

Use a dedicated key for this endpoint and the same database for every instance using that key. Set GEMINI_PRICING_VALID_UNTIL to the date through which the verified rates may be used. Expired pricing, missing configuration and database errors disable paid intake. Budget accounting assumes text-only Standard billing for this fixed endpoint. Recheck the model limits and rates before extending the date. [Gemini pricing and limits](https://aistudio.google.com/docs/models/gemini-3.1-flash-lite) · [Vercel request headers](https://vercel.com/docs/headers/request-headers)

Apply the SQL schema with `node --env-file=.env.local scripts/migrate-intake.mjs`. Configure the four server variables listed in `.env.example`. Generate a separate random INTAKE_IP_SECRET of at least 32 characters. Keep the Neon connection string and Gemini key server-side.

### Saved reports and delivery

Sharing requires explicit consent. The server validates the workloads and recalculates the estimate, then writes a versioned public projection to Neon under a random UUID. The public page and image use that stored projection, so a catalogue refresh does not change saved totals. They read only `saved_reports`. Report contacts and opt-in records live in separate tables with row-level security enabled and no public grants. The server connection owns the tables and remains private.

The report endpoint bounds bodies to 24 KB and uses Neon-backed per-IP counters with separate buckets for sharing and contact submissions. Email may be requested after the report exists. Each report/email pair has one delivery record. Resend deduplicates concurrent requests and retries with a stable idempotency key. An unconfirmed send can be retried within 23 hours. After that the app keeps the existing record and link available. The UI distinguishes stored requests, provider acceptance, and uncertain delivery. Price-alert and call-interest consent are separate from report email. The app records those preferences and leaves automatic outreach for a later release.

Apply the report migration with `node --env-file=.env.local scripts/migrate-reports.mjs`. Use an HTTPS `REPORT_SITE_URL` for the deployed origin, or use the Vercel deployment URL fallback. Set `RESEND_API_KEY` and `REPORT_FROM_EMAIL` to a Resend key and a verified sender address. Sharing works when email is unavailable. [Resend email API](https://resend.com/docs/api-reference/emails/send-email)

At 10,000 reports a day, cache the catalogue per worker and benchmark the bounded per-line scenario scan against percentile latency targets. Index public snapshot IDs for reads, set retention for stale reports and queue email delivery with idempotency keys. Keep the shared AI ceiling and use manual entry for traffic above its capacity.

