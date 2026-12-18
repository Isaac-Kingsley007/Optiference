## Day 1 — 2026-12-15

**Hours worked:** 4

**Shipped today:**
- Analysed the assignment and identified the functional and
  non-functional requirements.
- Defined the product concept and finalised the name Optiference.
- Evaluated technology choices and planned the system architecture.
- Scaffolded the Next.js project using TypeScript, Tailwind CSS
  and pnpm.
- Planned and wrote some implementation documents

**Learned:**
- Understood how LLM pricing, prompt caching, batch processing
  and model routing influence inference costs
- Meaning to terms like North Star metric

**Stuck on:**
- Establishing reliable quality tiers across different models
  and task types.
- Deciding and planning a proper cost engine math logic

**Tomorrow:**
- Research official model pricing across six providers.
- Start customer interviews.
- start and complete first phase of build - user input
- If possible Implement the initial cost calculation engine.

## Day 2 — 2026-12-16

**Hours worked:** 5

**Shipped today:**
- Researched model pricing and quality tiers and built the model catalogue.
- Set up GitHub Actions to run lint, type checks, and tests.
- Built the cost engine to estimate current and optimised workload costs.
- Built the landing page and manual workload form.
- Set up the Neon Postgres database.

**Learned:**
- How to compare model details and pricing across providers.
- How a cost engine estimates spending from workload inputs.

**Stuck on:**
- Getting Gemini connected for plain-English workload entry.
- Understanding how the engine combines savings without double-counting.

**Tomorrow:**
- Build the report with current and optimised monthly costs, monthly and annual savings, and recommendations for each workload.
- Add the savings chart, show the Meterline offer separately, and test the $50 and $1,000 monthly savings thresholds.
- If the report is ready, start the database schema for saved reports and shareable links.

## Day 3 — 2026-12-17

**Hours worked:** 3

**Shipped today:**
- Replaced the basic estimate with a savings report showing current and optimised costs, monthly and annual savings, and recommendations for each workload.
- Added comparisons for up to three qualifying models, a chart showing how each change contributes to savings, and a separate estimate for Meterline's hypothetical offer.
- Added and tested report actions around the $50 and $1,000 monthly savings thresholds.
- Drafted the go-to-market plan, unit economics, and product metrics.
- Corrected the Gemini API key and shortened the per-IP rate-limit window from 15 to 5 minutes while keeping the shared $5 daily cap.
- Fixed GitHub Actions type-checking by generating Next.js route types before running TypeScript. The commits for this session were recorded after midnight IST on 18 December.

**Learned:**
- How a shared budget reserves an estimated cost before each request and frees unused capacity when usage is confirmed.
- Why a fresh CI checkout needs `next typegen` before TypeScript can find `LayoutProps`.

**Stuck on:**
- Failed Gemini requests held budget reservations and slowed down testing. Correcting the API key let me verify that Gemini could respond.

**Tomorrow:**
- Save report snapshots in Neon and give each one a public link that exposes models, volumes, and savings while keeping contact details and raw descriptions private.
- Add optional email delivery after results, with rate limiting and separate consent for price alerts.
- Generate a social preview showing the savings figure, then test opening a shared report in a fresh browser and receiving the report email.
