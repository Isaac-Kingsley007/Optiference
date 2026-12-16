# Optiference pricing sources

Checked 2026-12-16. Paid text inference in USD per million tokens. Storage uses USD per million token-hours. Excludes free quotas, subscriptions, tools, tax, region and priority premiums. Count billed reasoning tokens in output where applicable. This is a selected catalogue for the Credex brief.

## Integration rules

- Read data/models.json → models and data/pricing.json → prices. Join on key. Send only modelId to a provider. Catalogue tiers are relative product roles within the selected families. They do not establish task quality. Use MODEL_TIERS.md for that later step.
- Select one band per request before aggregation. Split mixed workloads at boundaries. For flat rates multiply each token count by its corresponding rate, sum, then divide by one million. Use ordinary input for misses unless a priced write replaces it. Write amounts are full token rates. Never bill both for the same tokens.
- Null means unverified or inapplicable. An empty cacheWrites map means no separately modelled write tier. Never substitute zero for missing prices. Require eligibility before claiming savings. Where minimums or hit rates are unknown, require measured cached token counts or show only a labelled scenario. Verify unknown output limits before claiming compatibility. K and M limit labels are conservatively normalised to decimal thousands and millions unless exact counts are published.
- Only combine batch and cache on the same requests where batchCacheStacking is priced. Each batch row already includes the discount. Use batch only within the delay-tolerant share. Unknown completion windows need confirmation. A 24-hour window can expire. Use remaining synchronous rates for ordinary traffic.
- Source links after each provider cover model identity, limits, discounts and conditions. Rates calculated from official multipliers are identified below. Meterline's hypothetical 20% off list comes from the assignment, outside these vendor rates. Never apply it automatically to an already discounted subtotal.

## OpenAI

The entire request changes band above 272,000 input tokens. Model pages document double input and cache rates and 1.5× output. Batch is half of standard including listed cache tiers. Use 30-minute writes by default. Extended writes cover 12 hours. Minimum cacheable prefix is 1,024 tokens.

### GPT-6.3 Astra (gpt-6.3-astra)

- gpt-6.3-astra ≤ 272000 input tokens: input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching: write 30m $10, 12h $20 / read $0.4 — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-16
- Batch: input $4 / output $20 / write 30m $5, 12h $10 / read $0.2 — https://developers.openai.com/api/docs/pricing — checked 2026-12-16

- gpt-6.3-astra > 272000 input tokens: input $16 / output $60 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching: write 30m $20, 12h $40 / read $0.8 — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-16
- Batch: input $8 / output $30 / write 30m $10, 12h $20 / read $0.4 — https://developers.openai.com/api/docs/pricing — checked 2026-12-16

### GPT-6.2 Sol (gpt-6.2-sol)

- gpt-6.2-sol ≤ 272000 input tokens: input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching: write 30m $2.5, 12h $5 / read $0.1 — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-16
- Batch: input $1 / output $5 / write 30m $1.25, 12h $2.5 / read $0.05 — https://developers.openai.com/api/docs/pricing — checked 2026-12-16

- gpt-6.2-sol > 272000 input tokens: input $4 / output $15 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching: write 30m $5, 12h $10 / read $0.2 — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-16
- Batch: input $2 / output $7.5 / write 30m $2.5, 12h $5 / read $0.1 — https://developers.openai.com/api/docs/pricing — checked 2026-12-16

### GPT-6.1 Terra (gpt-6.1-terra)

- gpt-6.1-terra ≤ 272000 input tokens: input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching: write 30m $1.25, 12h $2.5 / read $0.05 — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-16
- Batch: input $0.5 / output $2.5 / write 30m $0.625, 12h $1.25 / read $0.025 — https://developers.openai.com/api/docs/pricing — checked 2026-12-16

- gpt-6.1-terra > 272000 input tokens: input $2 / output $7.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching: write 30m $2.5, 12h $5 / read $0.1 — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-16
- Batch: input $1 / output $3.75 / write 30m $1.25, 12h $2.5 / read $0.05 — https://developers.openai.com/api/docs/pricing — checked 2026-12-16

### GPT-6 Luna (gpt-6-luna)

- gpt-6-luna ≤ 272000 input tokens: input $0.1 / output $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching: write 30m $0.125, 12h $0.25 / read $0.01 — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-16
- Batch: input $0.05 / output $0.25 / write 30m $0.0625, 12h $0.125 / read $0.005 — https://developers.openai.com/api/docs/pricing — checked 2026-12-16

- gpt-6-luna > 272000 input tokens: input $0.2 / output $0.75 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching: write 30m $0.25, 12h $0.5 / read $0.02 — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-16
- Batch: input $0.1 / output $0.375 / write 30m $0.125, 12h $0.25 / read $0.01 — https://developers.openai.com/api/docs/pricing — checked 2026-12-16

Supporting documentation

- <https://developers.openai.com/api/docs/models/gpt-6.3-astra>
- <https://developers.openai.com/api/docs/pricing>
- <https://developers.openai.com/api/docs/guides/prompt-caching>
- <https://developers.openai.com/api/docs/guides/batch>
- <https://developers.openai.com/api/docs/models/gpt-6.2-sol>
- <https://developers.openai.com/api/docs/models/gpt-6.1-terra>
- <https://developers.openai.com/api/docs/models/gpt-6-luna>

## Anthropic

Global Claude API. Fable is the top selection, with Opus and Sonnet as intermediate options. Haiku changes all rates above 100,000 input tokens including cached input. Minimum 512 tokens. Writes cover five minutes or one hour. Cache rates stack with the 50% batch reduction.

### Claude Fable 5.2 (claude-fable-5-2)

- claude-fable-5-2: input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching: write 5m $10, 1h $16 / read $0.2 — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-16
- Batch: input $4 / output $20 / write 5m $5, 1h $8 / read $0.1 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16

### Claude Opus 5.5 (claude-opus-5-5)

- claude-opus-5-5: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching: write 5m $5, 1h $8 / read $0.2 — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-16
- Batch: input $2 / output $10 / write 5m $2.5, 1h $4 / read $0.1 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16

### Claude Sonnet 5.5 (claude-sonnet-5-5)

- claude-sonnet-5-5: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching: write 5m $2.5, 1h $4 / read $0.1 — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-16
- Batch: input $1 / output $5 / write 5m $1.25, 1h $2 / read $0.05 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16

### Claude Haiku 5.5 (claude-haiku-5-5)

- claude-haiku-5-5 ≤ 100000 input tokens: input $0.1 / output $0.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching: write 5m $0.125, 1h $0.2 / read $0.01 — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-16
- Batch: input $0.05 / output $0.25 / write 5m $0.0625, 1h $0.1 / read $0.005 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16

- claude-haiku-5-5 > 100000 input tokens: input $0.5 / output $2.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching: write 5m $0.625, 1h $1 / read $0.05 — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-16
- Batch: input $0.25 / output $1.25 / write 5m $0.3125, 1h $0.5 / read $0.025 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16

Supporting documentation

- <https://platform.claude.com/docs/en/about-claude/models/overview>
- <https://platform.claude.com/docs/en/about-claude/pricing>
- <https://platform.claude.com/docs/en/build-with-claude/prompt-caching>
- <https://platform.claude.com/docs/en/build-with-claude/batch-processing>

## Google Gemini

Carbon, Neon and Hydrogen cover Gemini 4. Flash-Lite adds lower-cost text options. Gemini 4 implicit cache needs 4,096 tokens, with best-effort retention and no storage fee. Refresh before 2027-01-12 when Google schedules a write-pricing change. Default synchronous output limit shown separately from long decode. Flash-Lite storage applies to explicit caching only. Check minimums and storage duration before recommending. Use the model pages for Flash-Lite batch storage rates.

- Gemini 4 cache eligibility also excludes the trailing 2,050 input tokens from the cached rate. Phase 1 caps the eligible repeated prefix accordingly. [Google GenerateContent caching guide](https://aistudio.google.com/docs/caching?generate-content=true) — checked 2026-12-16.

### Gemini 4 Carbon (gemini-4-carbon)

- gemini-4-carbon: input $4 / output $20 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Prompt caching: write no separate tier modelled / read $0.2 / storage $0 per 1M token-hours — https://ai.google.dev/gemini-api/docs/caching — checked 2026-12-16
- Batch: input $2 / output $10 / write no separate tier modelled / read $0.1 / storage $0 per 1M token-hours — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16

### Gemini 4 Neon (gemini-4-neon)

- gemini-4-neon: input $3 / output $15 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Prompt caching: write no separate tier modelled / read $0.15 / storage $0 per 1M token-hours — https://ai.google.dev/gemini-api/docs/caching — checked 2026-12-16
- Batch: input $1.5 / output $7.5 / write no separate tier modelled / read $0.075 / storage $0 per 1M token-hours — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16

### Gemini 4 Hydrogen (gemini-4-hydrogen)

- gemini-4-hydrogen: input $1.5 / output $7.5 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Prompt caching: write no separate tier modelled / read $0.075 / storage $0 per 1M token-hours — https://ai.google.dev/gemini-api/docs/caching — checked 2026-12-16
- Batch: input $0.75 / output $3.75 / write no separate tier modelled / read $0.0375 / storage $0 per 1M token-hours — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16

### Gemini 3.5 Flash-Lite (gemini-3.5-flash-lite)

- gemini-3.5-flash-lite: input $0.3 / output $2.5 per 1M tokens — https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite — checked 2026-12-16
- Prompt caching: write no separate tier modelled / read $0.03 / storage $1 per 1M token-hours — https://ai.google.dev/gemini-api/docs/caching — checked 2026-12-16
- Batch: input $0.15 / output $1.25 / write no separate tier modelled / read $0.015 / storage $1 per 1M token-hours — https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite — checked 2026-12-16

### Gemini 3.1 Flash-Lite (gemini-3.1-flash-lite)

- gemini-3.1-flash-lite: input $0.25 / output $1.5 per 1M tokens — https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-lite — checked 2026-12-16
- Prompt caching: write no separate tier modelled / read $0.025 / storage $1 per 1M token-hours — https://ai.google.dev/gemini-api/docs/caching — checked 2026-12-16
- Batch: input $0.125 / output $0.75 / write no separate tier modelled / read $0.0125 / storage $0.5 per 1M token-hours — https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-lite — checked 2026-12-16

Supporting documentation

- <https://ai.google.dev/gemini-api/docs/models/gemini-4-carbon>
- <https://ai.google.dev/gemini-api/docs/pricing>
- <https://ai.google.dev/gemini-api/docs/caching>
- <https://ai.google.dev/gemini-api/docs/batch-api>
- <https://ai.google.dev/gemini-api/docs/models/gemini-4-neon>
- <https://ai.google.dev/gemini-api/docs/models/gemini-4-hydrogen>
- <https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite>
- <https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-lite>

## Mistral

Large, Small and Ministral span the selected general text range. Model pages list batching. Batch rates use the published 50% discount. Confirm the job deadline before including savings for a strict 24-hour limit. Cache reads use the documented 10% default unless overridden, with 64-token blocks. No combined discount assumed.

- Mistral's default 24-hour setting is a job expiry. Unfinished jobs can expire. Phase 1 leaves the batch completion field unverified. [Mistral Batch Processing](https://docs.mistral.ai/inference/batch-processing#faq) — checked 2026-12-16.

### Mistral Large 4 (mistral-large)

- mistral-large: input $0.7 / output $2.1 per 1M tokens — https://docs.mistral.ai/models/mistral-large-4-0 — checked 2026-12-16
- Prompt caching: write no separate tier modelled / read $0.07 — https://docs.mistral.ai/inference/conversations/advanced/prompt-caching — checked 2026-12-16
- Batch: input $0.35 / output $1.05 — https://docs.mistral.ai/capabilities/batch — checked 2026-12-16

### Mistral Small 4 (mistral-small-2603)

- mistral-small-2603: input $0.15 / output $0.6 per 1M tokens — https://docs.mistral.ai/models/mistral-small-4-0-26-03 — checked 2026-12-16
- Prompt caching: write no separate tier modelled / read $0.015 — https://docs.mistral.ai/inference/conversations/advanced/prompt-caching — checked 2026-12-16
- Batch: input $0.075 / output $0.3 — https://docs.mistral.ai/capabilities/batch — checked 2026-12-16

### Ministral 3 3B (ministral-3b-2512)

- ministral-3b-2512: input $0.1 / output $0.1 per 1M tokens — https://docs.mistral.ai/models/ministral-3-3b-25-12 — checked 2026-12-16
- Prompt caching: write no separate tier modelled / read $0.01 — https://docs.mistral.ai/inference/conversations/advanced/prompt-caching — checked 2026-12-16
- Batch: input $0.05 / output $0.05 — https://docs.mistral.ai/capabilities/batch — checked 2026-12-16

Supporting documentation

- <https://docs.mistral.ai/models/mistral-large-4-0>
- <https://docs.mistral.ai/inference/conversations/advanced/prompt-caching>
- <https://docs.mistral.ai/capabilities/batch>
- <https://docs.mistral.ai/models/mistral-small-4-0-26-03>
- <https://docs.mistral.ai/models/ministral-3-3b-25-12>

## DeepSeek

Only two distinct first-party API models are listed. Flash legacy names resolve to the same model. No independent mid-tier price could be verified. Treat peak and off-peak as time windows, never as model variants or batch pricing. Peak is Monday through Friday 01:00–04:00 and 06:00–10:00 UTC excluding Chinese public holidays, with end times exclusive. Weight by actual request distribution. If unknown show a range. Cache hit and miss are separate rates. No verified batch tariff.

### DeepSeek V4 Pro 0813 (deepseek-v4-pro)

- deepseek-v4-pro peak: input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
- Prompt caching: write no separate tier modelled / read $0.044 — https://api-docs.deepseek.com/guides/kv_cache — checked 2026-12-16
- Batch rate unverified. Exclude from batch estimates.

- deepseek-v4-pro offPeak: input $0.66 / output $1.98 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
- Prompt caching: write no separate tier modelled / read $0.022 — https://api-docs.deepseek.com/guides/kv_cache — checked 2026-12-16
- Batch rate unverified. Exclude from batch estimates.

### DeepSeek V4.1 Flash 1214 (deepseek-flash)

- deepseek-flash peak: input $0.3 / output $1.2 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
- Prompt caching: write no separate tier modelled / read $0.006 — https://api-docs.deepseek.com/guides/kv_cache — checked 2026-12-16
- Batch rate unverified. Exclude from batch estimates.

- deepseek-flash offPeak: input $0.15 / output $0.6 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
- Prompt caching: write no separate tier modelled / read $0.003 — https://api-docs.deepseek.com/guides/kv_cache — checked 2026-12-16
- Batch rate unverified. Exclude from batch estimates.

Supporting documentation

- <https://api-docs.deepseek.com/quick_start/pricing/>
- <https://api-docs.deepseek.com/guides/kv_cache>

## Groq

Hosted open-weight models on the developer plan. Positions reflect selected parameter sizes, not a quality ranking. Qwen 27B is preview. Flag preview risk and do not assume GPT-OSS discounts for it. GPT-OSS batch and cache each use a documented 50% discount separately. Select the 24-hour batch window. Cache expires after two idle hours. Enterprise-only Llama prices require a quote and are excluded.

### GPT-OSS 120B (openai/gpt-oss-120b)

- openai/gpt-oss-120b: input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-16
- Prompt caching: write no separate tier modelled / read $0.165 — https://console.groq.com/docs/prompt-caching — checked 2026-12-16
- Batch: input $0.165 / output $0.355 — https://console.groq.com/docs/batch — checked 2026-12-16

### Qwen3.8 27B (qwen/qwen3.8-27b)

- qwen/qwen3.8-27b: input $0.8 / output $4 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-16
- Prompt caching: write no separate tier modelled / read unverified — https://console.groq.com/docs/prompt-caching — checked 2026-12-16
- Batch rate unverified. Exclude from batch estimates.

### GPT-OSS 20B (openai/gpt-oss-20b)

- openai/gpt-oss-20b: input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-16
- Prompt caching: write no separate tier modelled / read $0.085 — https://console.groq.com/docs/prompt-caching — checked 2026-12-16
- Batch: input $0.085 / output $0.18 — https://console.groq.com/docs/batch — checked 2026-12-16

Supporting documentation

- <https://console.groq.com/docs/models>
- <https://console.groq.com/docs/prompt-caching>
- <https://console.groq.com/docs/batch>


