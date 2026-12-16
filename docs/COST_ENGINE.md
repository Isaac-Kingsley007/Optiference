# Optiference cost engine

Use this guide with the Credex Round 1 PDF and root AGENTS.md. The PDF defines the assignment. The policies below resolve implementation choices and can be revised with documented reasoning. All example prices are synthetic unit-test fixtures. Never ship them as provider data.

## Contract

Build one pure TypeScript entry point, such as optimise(lines, catalogue, assumptions). It takes validated, confirmed data and returns a serialisable report. Keep React, database calls, time, random values, AI and network access outside it. Compute again on the server from validated inputs when saving a report. Never trust totals posted by the browser.

| Input | Meaning and checks |
|---|---|
| lineId, providerId, modelId | Stable line ID and a verified provider/model pair. Keep duplicate workloads distinct. |
| requests, inputTokens, outputTokens | Monthly request count and mean tokens per request. Require positive safe integer requests, nonnegative finite tokens and some billable usage. Reject extreme counts before arithmetic. |
| task | chat, classification/extraction, summarisation, code generation, RAG/Q&A or agentic/multi-step |
| quality | must stay frontier, good enough is fine or cheapest that works |
| prefixShare, delayShare | Repeated input fraction and fraction that can wait 24 hours. Convert UI percentages to [0,1] once. |
| assumptions | Versioned cache reuse, routing eligibility, price policy and task thresholds. Include inferred input flags for display. |

Model a single API call per request. For agents, use actual model calls including retries and separate lines per model. Explain this in the form. Preserve token volumes across candidates as an approximation. Warn that tokenisers, reasoning tokens and output lengths may differ. Exclude taxes, subscriptions, tools and negotiated rates unless explicitly modelled. Describe current cost as an estimated standard list-price baseline.

## Catalogue and evidence

Use typed, immutable, versioned records. A local JSON dataset is sufficient. Store stable IDs, display names, endpoint, currency, rate units, availability, context window, output limit, task evidence, official price URLs and check date. Record ordinary input/output rates, long-context boundaries, batch prices, cache read/write rates, minimum cacheable prefix, increments, TTL, storage, and documented combinations. Keep separate provider-specific pricing functions for rules a flat table cannot represent.

Cover flagship, mid-tier and smallest offerings from OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek and a hosted open-weight provider such as Groq or Together. Check availability in submission week. Link every price to PRICING_SOURCES.md and every task placement to MODEL_TIERS.md. Do not infer quality from price or model size. Validate catalogue IDs, units, source coverage and nonnegative rates at build time. Zero is a verified free rate. Unknown is never zero.

Use ordered task-specific tiers 3 frontier, 2 standard and 1 basic, with minimums 3, 2 and 1 respectively for the three quality choices above. An unsupported or unevaluated task has no tier. Exclude that candidate and explain the gap. Require output and combined context to fit and respect documented task capabilities. Flag averages near limits. A benchmark tier is a screening heuristic. Recommend testing on representative examples before switching.

## Pricing one workload

Use USD per million tokens throughout. Keep decimal precision through aggregation and round only in the presentation layer. Use stable decimal strings at serialisation boundaries. Evaluate per-request price thresholds before multiplying by volume.

    M = 1,000,000
    N = requests per month
    I, O = mean input and output tokens
    P, Q = ordinary input and output prices
    baseline = N × (I × P + O × Q) / M

For tiered endpoints apply the published rule, including whether crossing a boundary reprices the whole request. A missing required baseline rate produces an unpriced result and suppresses the affected combined totals. Missing optional prices disable only that option.

### Step 1. Compare model choices

Calculate the current baseline even if the current model fails the selected quality floor. Enumerate keeping the current model, replacing all calls with each eligible alternative, and splitting easy calls between a smaller eligible model and the current one. Only recommend plans in which every active model qualifies. A full switch and routing are alternative plans for the same traffic.

For routing, a starting sensitivity scenario is 25% easy requests and 75% unchanged. This conservative trial keeps most traffic on the existing model while testing a smaller one. It is an assumption, not a measured property. Show the split, allow adjustment and require the user to confirm easy traffic can be identified before counting it in the headline. Until then show it separately. Assume existing application rules classify easy calls at zero additional cost and disclose that assumption. Do not add an LLM router.

    routed = cost(small, N × easyShare) + cost(current, N × (1 − easyShare))

Treat fractional segments as expected volumes. Recompute cache feasibility separately on each endpoint. If request lengths or delay eligibility by segment are unknown, use the same averages and shares and disclose the independence assumption.

### Step 2. Evaluate caching

For each chosen endpoint take the eligible repeated prefix R, rounded down to any provider increment. Below its minimum set R to zero. The repeated fraction measures length. It says nothing about cache hits. Obtain a user-confirmed reuse estimate or present an illustrative scenario separately. Exclude uncertain gains from headline savings. For explicit writes, derive write counts from prefix groups, reuse windows and expiry when known.

For n calls sharing one price band, let H be prefix reads, W prefix writes bundled with calls and U ordinary misses. H + W + U = n. With read rate Pr and total write rate Pw, the illustrative bundled-write formula is

    cost = [n × ((I − R) × P + O × Q)
            + R × (H × Pr + W × Pw + U × P)] / M
            + storageUSD

Convert a write surcharge to the total write price once. If writes are separate operations, price ordinary misses normally and add separate write fees only as documented. For automatic caches with no write tariff, use ordinary misses. Include storage duration and units if charged. Do not assume a warm first request. Compare against no caching and reject a higher total.

### Step 3. Evaluate batching jointly

Split each endpoint into n × delayShare eligible calls and the remaining immediate calls. Evaluate ordinary, cache-only, batch-only and documented combined modes. Batch only the delay-tolerant share and use actual batch input and output rates. Where stacking is unsupported, compare batch alone on delayed calls against caching those calls. Immediate calls can still use caching. Re-evaluate writes and storage for each complete alternative. Never apply two independent discount percentages to the same tokens. Sum all segments once.

### Step 4. Compare Meterline

The brief assumes a flat 20% off list price. For each eligible plan compute 0.80 × its standard list cost on covered traffic. Use the better of this offer and the available technical price for the same traffic. For the MVP assume whole-line coverage with no stacking, minimum volume or extra fees. State these assumptions. If list is $100 and technical pricing is $74, the $80 offer adds $0. If technical pricing is $90 it adds $10. Show technical results first and the separate optional committed scenario. Never advertise a guaranteed quote.

## Selection, attribution and display

1. For each model allocation calculate C0 at its own ordinary rates, C1 as the cheapest feasible cost with caching allowed, and C2 as the cheapest feasible cost with caching and batching available. Each stage includes the prior choices. This allows batch to displace cache. Label chart values as incremental effects in this order.
2. Choose the allocation with lowest C2. Break ties by fewer changes, then higher task tier and stable model ID. Rank the three best distinct eligible single models by their own C2, showing list and optimised costs, quality, trade-off and evidence. Also identify the cheapest list-price match. Show fewer if necessary with reasons. Keep mixed routing separate.
3. For the winning technical plan, attribute baseline minus C0 to either switching or routing, C0 minus C1 to caching and C1 minus C2 to batching. A negative first step is a cost increase. Display it explicitly. Never hide it by clamping individual deltas. Explain that the order affects attribution. For the committed alternative compare all eligible allocations and show its incremental difference from the technical winner, including any changed model.
4. If no candidate qualifies, show the baseline and an unresolved quality warning. If the current model fails the requirement and all valid choices cost more, show the extra cost as an upgrade. Do not present it as savings. Suppress misleading combined savings when lines remain unresolved.
5. Aggregate unrounded amounts across lines. Monthly change = baseline − proposed. Annual change = 12 × monthly change. Percentage = 100 × monthly change / baseline when baseline is positive. Otherwise show unavailable. Show cost increases separately from positive savings and explain any rounding difference.
6. Return per-line IDs, baseline, winning segments, alternatives, applied rates, tier evidence, assumptions, reasons, exclusions and contributions. Include totals with and without Meterline, catalogue and policy versions. Snapshot the rates and results for public reports. Keep raw prompts, email and company out of the report object.

Use technical monthly savings before Meterline for CTA thresholds. Above $1,000 show the Meterline call invitation. Below $50 or already efficient offer a price-drop signup. At exactly $50 or $1,000 show the ordinary report action. This threshold basis is a product decision.

## Worked regression fixture

Use 100,000 summarisation calls, 1,000 input and 200 output tokens each. Require tier 2. Model A costs $10/$30 per million input/output, B costs $3/$10, C costs $1/$5. A and B qualify. C is tier 1. Assume routing disabled. Half the calls can wait. B offers batch at $1.50/$5, cache reads at $1, ordinary misses, free storage and no stacking. A has no discounts. Assume 400 repeated tokens with 75% confirmed hits in each pool and no minimum.

| Stage | Calculation | USD/month |
|---|---|---:|
| A baseline | 100 × 10 + 20 × 30 | 1,600 |
| B list | 100 × 3 + 20 × 10 | 500 |
| B caching only | 500 − 30 million reads × $2 per million | 440 |
| B immediate half with cache | 440 / 2 | 220 |
| B delayed half with batch | 500 / 4 | 125 |
| Technical winner | 220 + 125 | 345 |
| Meterline on B list | 500 × 0.80 | 400 |

Technical savings are $1,255 monthly and $15,060 annually. Contributions are $1,100 switching, $60 caching, $95 incremental batching and $0 routing. Meterline adds $0. Charging $125 of batch savings on top of $60 of cache savings would overstate savings by $30.

## Tests to implement with Vitest

- Reproduce the fixture including the chart sum and excluded $200 model C. Repeat with a frontier floor that only A meets.
- Route 25% from A to B at ordinary rates only. Expect $1,325. Confirm no simultaneous full replacement credit.
- With 100% repeated tokens and zero hits, a premium write rate must not force caching. Test below, at and above the cache minimum.
- Exercise delay shares 0 and 1, explicit stacking allowed and unsupported, both commitment examples, and a long-context threshold.
- Test unverified prices, zero-cost baseline, unknown tasks, equal-cost ties, no eligible candidates, invalid percentages and mixed workloads.
- Assert deterministic output, no mutation, exact traffic conservation, chart reconciliation before rounding and stable saved snapshots after catalogue updates. Document actual tests in TESTS.md.

## Phase 1 implementation details

The engine entry point is [lib/engine/index.ts](../lib/engine/index.ts). It accepts bounded percentage fields from 0 to 100 and assumptions keyed by line ID. It keeps USD amounts as decimal strings through report generation. The checked-in [example input and report excerpt](engine-example.json) is generated and verified by Vitest.

- Unknown required baseline pricing yields an explicit unpriced result and suppresses affected aggregates. With unknown DeepSeek peak share, the baseline reports its endpoint range. Recommendations use the lower bound for comparison and exclude other time-priced endpoints until the user supplies a peak share.
- Cache assumptions are per model and service pool. A priced-write cache requires the write share and the selected TTL. An explicit-storage pool requires the projected total prefix-hours divided by the number of requests in that pool. Supply estimates that account for expiry and new cache entries. The first request is treated as cold. The Gemini 4 rules cap cached tokens to leave 2,050 trailing tokens at ordinary rates.
- A model with an unknown applicable token limit, insufficient evidence or a preview or proxy placement awaiting validation stays out of the ranking. Its existing list-price baseline remains available when priced. The cheapest single-model list price and the top three optimised single models are exposed separately.
- If the baseline and all compatible alternatives have zero technical savings, the result favours keeping the current configuration when it meets the required constraints. An increase required to meet the selected tier is shown as signed savings.
