# Optiference model quality tiers

Reviewed 16 December 2026 for the 21 endpoints in data/models.json. The evidence comes from public model cards, release evaluations and API documentation. These are Optiference screening judgements. No local benchmark runs were performed.

## Reading the matrix

Each cell gives a tier and a linked evidence code. Follow the link to the model’s references, reported results and task-by-task rationale. The same sources are stored once per model in data/model-tiers.json and apply to each of its six placements.

- **3 · Frontier** is reserved for demanding work with leading results in a relevant comparison or explicit top-end product guidance. A placement based on indirect evidence remains provisional.
- **2 · Standard** covers everyday production candidates with validation and review.
- **1 · Basic** limits consideration to narrow, easy-to-check workloads.
- **— · Insufficient** means no defensible placement. Exclude it, even for the lowest quality floor.
- **B** indicates a published evaluation in the relevant task family. **D** indicates documented use or feature support. **P** indicates a transfer from a related capability. **X** marks missing evidence.

## Decision rules for Codex

Join records by exact key across the three data files. Filter model availability, limits and task support first. Compare the task tier with the selected minimum (3, 2 or 1). Exclude null. Show provisional matches separately until the user validates representative outputs. Do not include unvalidated proxies or preview endpoints in guaranteed savings. If no verified candidate qualifies, keep the current setup as a reference and explain the gap. Show fewer than three options if necessary. Rank eligible options by workload cost. Never average across tasks or infer quality from price.

Ratings use ordinal judgement across heterogeneous evidence. Scores belong to the linked source’s own model version, harness, reasoning budget and evaluation conditions. A Terminal-Bench 2.1 score cannot be ranked against 4.1. Coding-agent results indicate implementation ability under tools. Hosted endpoints can differ from original weights. Recheck aliases and preview availability before launch.

## What to validate on the user’s workload

| Task | Interpretation and acceptance check |
|---|---|
| Chat | Test multi-turn intent retention, tone and corrections. Instruction following alone gives partial evidence. |
| Classification / extraction | Test macro-F1 and exact field matches separately from JSON validity. Schema support alone earns no frontier rating. |
| Summarisation | Count unsupported statements, missed facts and changed numbers. Writing quality and context size do not measure faithfulness. |
| Code generation | Run hidden unit tests and review repository edits. Distinguish isolated functions from full issue resolution. |
| RAG / Q&A | Hold retrieved passages fixed. Check citation support, answer correctness and refusal when evidence is absent. Graph traversal, search and recall are proxies. |
| Agentic / multi-step | Check full task completion, tool selection and recovery in a sandbox. Function calling alone supports only a narrow role. |

For a model change, replay the same anonymised examples against both endpoints. Define acceptable regressions with the user before comparing cost. Save the evaluation separately. The deterministic engine reads these static tiers. It never asks an LLM to rank its own alternatives.

## Matrix

| Model | Chat | Extraction | Summary | Code | RAG | Agent |
|---|---|---|---|---|---|---|
| GPT-6.3 Astra | [2P](#model-1) | [2D](#model-1) | [2P](#model-1) | [3B](#model-1) | [2P](#model-1) | [3B](#model-1) |
| GPT-6.2 Sol | [2P](#model-2) | [2D](#model-2) | [2P](#model-2) | [3B](#model-2) | [2P](#model-2) | [3B](#model-2) |
| GPT-6.1 Terra | [2D](#model-3) | [2D](#model-3) | [2D](#model-3) | [2B](#model-3) | [2P](#model-3) | [2B](#model-3) |
| GPT-6 Luna | [1P](#model-4) | [2D](#model-4) | [1P](#model-4) | [—X](#model-4) | [—X](#model-4) | [1D](#model-4) |
| Claude Fable 5.2 | [2P](#model-5) | [2D](#model-5) | [2P](#model-5) | [3B](#model-5) | [3P](#model-5) | [3B](#model-5) |
| Claude Opus 5.5 | [3D](#model-6) | [2D](#model-6) | [2D](#model-6) | [3B](#model-6) | [2P](#model-6) | [3B](#model-6) |
| Claude Sonnet 5.5 | [3D](#model-7) | [2D](#model-7) | [2P](#model-7) | [3B](#model-7) | [2P](#model-7) | [3B](#model-7) |
| Claude Haiku 5.5 | [2D](#model-8) | [2D](#model-8) | [2D](#model-8) | [2B](#model-8) | [1P](#model-8) | [2D](#model-8) |
| Gemini 4 Carbon | [2P](#model-9) | [2D](#model-9) | [2P](#model-9) | [3B](#model-9) | [3P](#model-9) | [3B](#model-9) |
| Gemini 4 Neon | [2P](#model-10) | [2D](#model-10) | [2P](#model-10) | [3B](#model-10) | [3P](#model-10) | [3B](#model-10) |
| Gemini 4 Hydrogen | [2P](#model-11) | [2D](#model-11) | [2P](#model-11) | [2B](#model-11) | [2P](#model-11) | [3B](#model-11) |
| Gemini 3.5 Flash-Lite | [2P](#model-12) | [2D](#model-12) | [2P](#model-12) | [2B](#model-12) | [2P](#model-12) | [2B](#model-12) |
| Gemini 3.1 Flash-Lite | [1P](#model-13) | [2D](#model-13) | [1P](#model-13) | [2B](#model-13) | [1P](#model-13) | [1B](#model-13) |
| Mistral Large 4 | [2P](#model-14) | [2D](#model-14) | [2D](#model-14) | [3B](#model-14) | [2B](#model-14) | [3D](#model-14) |
| Mistral Small 4 | [2D](#model-15) | [2D](#model-15) | [2P](#model-15) | [2D](#model-15) | [2D](#model-15) | [2D](#model-15) |
| Ministral 3 3B | [1B](#model-16) | [1D](#model-16) | [1P](#model-16) | [—X](#model-16) | [1D](#model-16) | [1D](#model-16) |
| DeepSeek V4 Pro 0813 | [2P](#model-17) | [2D](#model-17) | [2P](#model-17) | [2B](#model-17) | [2P](#model-17) | [2B](#model-17) |
| DeepSeek V4.1 Flash 1214 | [2P](#model-18) | [2D](#model-18) | [1P](#model-18) | [2B](#model-18) | [2P](#model-18) | [3B](#model-18) |
| GPT-OSS 120B | [2P](#model-19) | [2D](#model-19) | [2P](#model-19) | [2B](#model-19) | [2P](#model-19) | [2B](#model-19) |
| Qwen3.8 27B | [2P](#model-20) | [2D](#model-20) | [2P](#model-20) | [2B](#model-20) | [2P](#model-20) | [2B](#model-20) |
| GPT-OSS 20B | [1P](#model-21) | [2D](#model-21) | [1P](#model-21) | [1B](#model-21) | [1P](#model-21) | [1B](#model-21) |

No frontier extraction or summarisation placement is justified by the evidence reviewed here. The high RAG placements are provisional. For strict frontier workloads in those categories, disclose the evidence gap rather than silently substituting a cheaper model.

## Sources and judgement by model

### Model 1

**GPT-6.3 Astra** · `openai:gpt-6.3-astra`

Terminal-Bench 4.1 67.3%, Vals Code Migration 89.6%, Vals Index v2.3 71.7%.

[Source 1 · developers.openai.com](https://developers.openai.com/api/docs/models/gpt-6.3-astra) · [Source 2 · openai.com](https://openai.com/index/introducing-gpt-6-3-astra/)

- **Chat (2, proxy)** — Project instructions support complex dialogue.
- **Classification / extraction (2, provider guidance)** — Structured responses for nested fields.
- **Summarisation (2, proxy)** — Professional drafting suggests multi-source synthesis.
- **Code generation (3, benchmark)** — Strong terminal and migration results.
- **RAG / Q&A (2, proxy)** — Research skills suggest evidence synthesis.
- **Agentic / multi-step (3, benchmark)** — Iterative correction and two complex coding evaluations.

### Model 2

**GPT-6.2 Sol** · `openai:gpt-6.2-sol`

DeepMind comparison for Sol reports Terminal-Bench 4.1 61.5%, GraphWalks BFS F1 80.1% and AutomationBench 41.3%.

[Source 1 · developers.openai.com](https://developers.openai.com/api/docs/models/gpt-6.2-sol) · [Source 2 · deepmind.google](https://deepmind.google/models/gemini/)

- **Chat (2, proxy)** — General assistance with tools.
- **Classification / extraction (2, provider guidance)** — Schema support suits routine records.
- **Summarisation (2, proxy)** — Graph traversal suggests tracking distributed facts.
- **Code generation (3, benchmark)** — Strong adjusted terminal result.
- **RAG / Q&A (2, proxy)** — Long-context traversal supports cross-reference lookup.
- **Agentic / multi-step (3, benchmark)** — Comparable workflow score to Opus in this table and strong terminal completion.

### Model 3

**GPT-6.1 Terra** · `openai:gpt-6.1-terra`

Terminal-Bench 4.0 50.3% at maximum effort. OpenAI reports improved OSWorld 2.1 performance.

[Source 1 · developers.openai.com](https://developers.openai.com/api/docs/models/gpt-6.1-terra) · [Source 2 · openai.com](https://openai.com/index/introducing-gpt-6-1-terra/)

- **Chat (2, provider guidance)** — Drafting and revision support conversational editing.
- **Classification / extraction (2, provider guidance)** — Catalogue matching and schema support.
- **Summarisation (2, provider guidance)** — Natural rewriting supports routine condensation.
- **Code generation (2, benchmark)** — Useful for bounded command-line fixes.
- **RAG / Q&A (2, proxy)** — Technical drawing interpretation suggests bounded QA.
- **Agentic / multi-step (2, benchmark)** — Desktop workflows supported with supervision.

### Model 4

**GPT-6 Luna** · `openai:gpt-6-luna`

OpenAI describes focused high-volume tasks and documents structured output and Responses API tools. No direct task score used.

[Source 1 · developers.openai.com](https://developers.openai.com/api/docs/models/gpt-6-luna)

- **Chat (1, proxy)** — Constrain intent and conversation length.
- **Classification / extraction (2, provider guidance)** — Fixed schema and focused throughput fit routine labels.
- **Summarisation (1, proxy)** — Short single-topic rewrites only.
- **Code generation (unrated, insufficient)** — No matched coding evaluation identified.
- **RAG / Q&A (unrated, insufficient)** — Insufficient evidence for grounded QA.
- **Agentic / multi-step (1, provider guidance)** — Limit to one supervised tool step.

### Model 5

**Claude Fable 5.2** · `anthropic:claude-fable-5-2`

FrontierSWE v2 69.9%, WANDR relaxed 82.1%, AutomationBench 51.4% and partial offline OSWorld 2.1 89.3%.

[Source 1 · www.anthropic.com](https://www.anthropic.com/claude-fable-and-mythos-5-2) · [Source 2 · platform.claude.com](https://platform.claude.com/docs/en/build-with-claude/structured-outputs) · [Source 3 · platform.claude.com](https://platform.claude.com/docs/en/about-claude/models/overview)

- **Chat (2, proxy)** — Complex instruction handling supports follow-ups.
- **Classification / extraction (2, provider guidance)** — Constrained JSON for routine fields.
- **Summarisation (2, proxy)** — Search and business work suggest synthesis.
- **Code generation (3, benchmark)** — Leading repository resolution in its comparison.
- **RAG / Q&A (3, proxy)** — Strong search plus scientific reasoning, validate citations.
- **Agentic / multi-step (3, benchmark)** — Strong workflow and desktop performance.

### Model 6

**Claude Opus 5.5** · `anthropic:claude-opus-5-5`

Terminal-Bench 4.0 66.4%, with WANDR relaxed 72.3% and AutomationBench 42.5% in the Fable comparison.

[Source 1 · www.anthropic.com](https://www.anthropic.com/claude-opus-5-5) · [Source 2 · platform.claude.com](https://platform.claude.com/docs/en/build-with-claude/structured-outputs) · [Source 3 · www.anthropic.com](https://www.anthropic.com/claude-fable-and-mythos-5-2)

- **Chat (3, provider guidance)** — Provider highlights clearer interaction and complex judgement.
- **Classification / extraction (2, provider guidance)** — Constrained fields with validation.
- **Summarisation (2, provider guidance)** — Clear professional writing supports routine digests.
- **Code generation (3, benchmark)** — High terminal completion at release.
- **RAG / Q&A (2, proxy)** — Search is a proxy for retrieval.
- **Agentic / multi-step (3, benchmark)** — Substantial business and coding workflow evidence.

### Model 7

**Claude Sonnet 5.5** · `anthropic:claude-sonnet-5-5`

Terminal-Bench 4.0 70.6%. DeepMind Hydrogen comparison reports OSWorld 2.1 offline subset 83.9%.

[Source 1 · www.anthropic.com](https://www.anthropic.com/claude-sonnet-5-5) · [Source 2 · platform.claude.com](https://platform.claude.com/docs/en/build-with-claude/structured-outputs) · [Source 3 · deepmind.google](https://deepmind.google/models/gemini/)

- **Chat (3, provider guidance)** — Strong collaborative writing and iterative dialogue.
- **Classification / extraction (2, provider guidance)** — Schema-constrained records.
- **Summarisation (2, proxy)** — Clear writing supports concise digests.
- **Code generation (3, benchmark)** — Strong terminal completion.
- **RAG / Q&A (2, proxy)** — Use supplied excerpts for bounded answers.
- **Agentic / multi-step (3, benchmark)** — Strong desktop and coding task evidence.

### Model 8

**Claude Haiku 5.5** · `anthropic:claude-haiku-5-5`

Terminal-Bench 4.0 39.2%, FrontierCode 1.1 main 46.4%. Anthropic explicitly describes support, classification and summaries.

[Source 1 · www.anthropic.com](https://www.anthropic.com/claude-haiku-5-5) · [Source 2 · platform.claude.com](https://platform.claude.com/docs/en/about-claude/models/overview)

- **Chat (2, provider guidance)** — Live customer support.
- **Classification / extraction (2, provider guidance)** — Recurring classification and routing.
- **Summarisation (2, provider guidance)** — Routine summaries and compaction.
- **Code generation (2, benchmark)** — Bounded subagent changes with tests.
- **RAG / Q&A (1, proxy)** — Keep lookup narrow and verify quotes.
- **Agentic / multi-step (2, provider guidance)** — Use as a supervised browser or coding worker.

### Model 9

**Gemini 4 Carbon** · `google:gemini-4-carbon`

Terminal-Bench 4.0 AA 65.2%, AutomationBench 53.9%, GraphWalks BFS F1 96.2% at 256k–1M.

[Source 1 · ai.google.dev](https://ai.google.dev/gemini-api/docs/models/gemini-4-carbon) · [Source 2 · deepmind.google](https://deepmind.google/models/model-cards/gemini-4-carbon/)

- **Chat (2, proxy)** — Complex reasoning supports technical dialogue.
- **Classification / extraction (2, provider guidance)** — Structured output for ordinary schemas.
- **Summarisation (2, proxy)** — Cross-reference tracking suggests long synthesis.
- **Code generation (3, benchmark)** — Strong terminal result.
- **RAG / Q&A (3, proxy)** — Strong graph recall across distant context, check grounding.
- **Agentic / multi-step (3, benchmark)** — Strong automation and terminal evidence.

### Model 10

**Gemini 4 Neon** · `google:gemini-4-neon`

Adjusted Terminal-Bench 4.1 65.2%, AutomationBench 56.3%, GraphWalks BFS F1 95.2% at 256k–1M.

[Source 1 · ai.google.dev](https://ai.google.dev/gemini-api/docs/models/gemini-4-neon) · [Source 2 · deepmind.google](https://deepmind.google/models/gemini/)

- **Chat (2, proxy)** — Knowledge work supports contextual dialogue.
- **Classification / extraction (2, provider guidance)** — Structured extraction with field checks.
- **Summarisation (2, proxy)** — Strong long-context linkage supports synthesis.
- **Code generation (3, benchmark)** — High terminal score.
- **RAG / Q&A (3, proxy)** — Long-range linking supports difficult document QA.
- **Agentic / multi-step (3, benchmark)** — Strong cross-tool workflow evidence.

### Model 11

**Gemini 4 Hydrogen** · `google:gemini-4-hydrogen`

Adjusted Terminal-Bench 4.1 57.0%, OSWorld 2.1 offline subset 77.6%, Agents’ Last Exam v1.1 71.6%.

[Source 1 · ai.google.dev](https://ai.google.dev/gemini-api/docs/models/gemini-4-hydrogen) · [Source 2 · deepmind.google](https://deepmind.google/models/gemini/)

- **Chat (2, proxy)** — Everyday reasoning for user questions.
- **Classification / extraction (2, provider guidance)** — Routine structured output.
- **Summarisation (2, proxy)** — Workflow tracking suggests routine summaries.
- **Code generation (2, benchmark)** — Everyday coding with review.
- **RAG / Q&A (2, proxy)** — Bounded context QA needs source checks.
- **Agentic / multi-step (3, benchmark)** — Strong performance on both desktop and knowledge workflows.

### Model 12

**Gemini 3.5 Flash-Lite** · `google:gemini-3.5-flash-lite`

SWE-Bench Pro public 54.2%, OSWorld Verified 74.0%, GDM-MRCR v2 at 128k 72.2%.

[Source 1 · ai.google.dev](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite) · [Source 2 · deepmind.google](https://deepmind.google/models/model-cards/gemini-3-5-flash-lite/)

- **Chat (2, proxy)** — Routine high-volume interaction.
- **Classification / extraction (2, provider guidance)** — Explicit simple extraction use case.
- **Summarisation (2, proxy)** — Long-range recall helps preserve detail.
- **Code generation (2, benchmark)** — Repository tasks with review.
- **RAG / Q&A (2, proxy)** — Multi-needle recall supports document lookup.
- **Agentic / multi-step (2, benchmark)** — Desktop tasks with checkpoints.

### Model 13

**Gemini 3.1 Flash-Lite** · `google:gemini-3.1-flash-lite`

LiveCodeBench 72.0% in the 3.1 card. The 3.5 comparison reports 60.1% GDM-MRCR and 54.3% OSWorld Verified for 3.1.

[Source 1 · ai.google.dev](https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-lite) · [Source 2 · deepmind.google](https://deepmind.google/models/model-cards/gemini-3-1-flash-lite/) · [Source 3 · deepmind.google](https://deepmind.google/models/model-cards/gemini-3-5-flash-lite/)

- **Chat (1, proxy)** — Short transactional turns.
- **Classification / extraction (2, provider guidance)** — Provider targets simple extraction.
- **Summarisation (1, proxy)** — Single-document condensation.
- **Code generation (2, benchmark)** — Bounded generation with tests.
- **RAG / Q&A (1, proxy)** — Lower recall than 3.5 warrants short contexts.
- **Agentic / multi-step (1, benchmark)** — Restrict autonomy given weaker desktop completion.

### Model 14

**Mistral Large 4** · `mistral:mistral-large`

DeepSWE v1.1 61.7% and SWE-Atlas-QnA 59.4%. Mistral describes AutomationBench workflows.

[Source 1 · docs.mistral.ai](https://docs.mistral.ai/models/mistral-large-4-0) · [Source 2 · mistral.ai](https://mistral.ai/news/mistral-large-4/)

- **Chat (2, proxy)** — Hybrid instruction handling.
- **Classification / extraction (2, provider guidance)** — Structured outputs for typed records.
- **Summarisation (2, provider guidance)** — Document editing for professional briefs.
- **Code generation (3, benchmark)** — Strong repository problem solving.
- **RAG / Q&A (2, benchmark)** — Repository QA evidence is domain-specific.
- **Agentic / multi-step (3, provider guidance)** — Multi-tool deliverables and repository work.

### Model 15

**Mistral Small 4** · `mistral:mistral-small-2603`

Mistral describes hybrid chat, coding and agent use. Its release compares reasoning performance with GPT-OSS 120B.

[Source 1 · docs.mistral.ai](https://docs.mistral.ai/models/mistral-small-4-0-26-03) · [Source 2 · mistral.ai](https://mistral.ai/news/mistral-small-4/)

- **Chat (2, provider guidance)** — Explicit general chat use.
- **Classification / extraction (2, provider guidance)** — Schema support for routine fields.
- **Summarisation (2, proxy)** — Instruction following supports summaries.
- **Code generation (2, provider guidance)** — Coding specialisation with selectable reasoning.
- **RAG / Q&A (2, provider guidance)** — Document Q&A support.
- **Agentic / multi-step (2, provider guidance)** — Bounded reasoning and tool use.

### Model 16

**Ministral 3 3B** · `mistral:ministral-3b-2512`

Instruct comparison reports WildBench 56.8 and Arena Hard 0.305. Separate reasoning weights are excluded.

[Source 1 · docs.mistral.ai](https://docs.mistral.ai/models/ministral-3-3b-25-12) · [Source 2 · huggingface.co](https://huggingface.co/mistralai/Ministral-3-3B-Instruct-2512)

- **Chat (1, benchmark)** — Simple exchanges with narrow scope.
- **Classification / extraction (1, provider guidance)** — Simple schemas with validation.
- **Summarisation (1, proxy)** — Single short passages.
- **Code generation (unrated, insufficient)** — No matched coding result used for this variant.
- **RAG / Q&A (1, provider guidance)** — Direct document lookups.
- **Agentic / multi-step (1, provider guidance)** — One fixed function call with review.

### Model 17

**DeepSeek V4 Pro 0813** · `deepseek:deepseek-v4-pro`

Pro 0813 reports DeepSWE 62.7, Toolathlon-Verified 74.1 and HLE 42.7 without tools.

[Source 1 · huggingface.co](https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro-0813) · [Source 2 · api-docs.deepseek.com](https://api-docs.deepseek.com/quick_start/pricing/)

- **Chat (2, proxy)** — Reasoning supports technical assistance.
- **Classification / extraction (2, provider guidance)** — JSON output requires validation.
- **Summarisation (2, proxy)** — Reasoning supports structured digests.
- **Code generation (2, benchmark)** — Repository evidence, older harness.
- **RAG / Q&A (2, proxy)** — Knowledge questions support bounded QA.
- **Agentic / multi-step (2, benchmark)** — Verified tools support supervised orchestration.

### Model 18

**DeepSeek V4.1 Flash 1214** · `deepseek:deepseek-flash`

Flash 1214 reports Terminal Bench 4.1 61.1, SWE-sweep 13.1 and OSWorld V2.1 83.3 with provider caveats.

[Source 1 · api-docs.deepseek.com](https://api-docs.deepseek.com/updates/) · [Source 2 · api-docs.deepseek.com](https://api-docs.deepseek.com/news/news261214/) · [Source 3 · api-docs.deepseek.com](https://api-docs.deepseek.com/quick_start/pricing/)

- **Chat (2, proxy)** — Interactive problem solving.
- **Classification / extraction (2, provider guidance)** — JSON plus field checks.
- **Summarisation (1, proxy)** — Limit to short task recaps.
- **Code generation (2, benchmark)** — Mixed terminal and repository signals.
- **RAG / Q&A (2, proxy)** — Search-assisted research requires evidence checks.
- **Agentic / multi-step (3, benchmark)** — Strong long-horizon desktop and terminal results.

### Model 19

**GPT-OSS 120B** · `groq:openai/gpt-oss-120b`

OpenAI reports 120B competitive with o4-mini on Codeforces, knowledge and tool tasks. Groq lists structured support.

[Source 1 · openai.com](https://openai.com/index/introducing-gpt-oss/) · [Source 2 · console.groq.com](https://console.groq.com/docs/structured-outputs) · [Source 3 · console.groq.com](https://console.groq.com/docs/models)

- **Chat (2, proxy)** — Instruction-following assistant.
- **Classification / extraction (2, provider guidance)** — Validate constrained fields.
- **Summarisation (2, proxy)** — Reasoning supports routine summaries.
- **Code generation (2, benchmark)** — Competition coding supports testable routines.
- **RAG / Q&A (2, proxy)** — General knowledge only approximates grounded QA.
- **Agentic / multi-step (2, benchmark)** — Tau-Bench evidence for tool workflows.

### Model 20

**Qwen3.8 27B** · `groq:qwen/qwen3.8-27b`

Qwen reports IFBench 79.5, SWE-bench Pro 61.7 and CoWorkBench 70.7. Groq endpoint is preview.

[Source 1 · huggingface.co](https://huggingface.co/Qwen/Qwen3.8-27B) · [Source 2 · console.groq.com](https://console.groq.com/docs/structured-outputs) · [Source 3 · console.groq.com](https://console.groq.com/docs/models)

- **Chat (2, proxy)** — Instruction following supports chat.
- **Classification / extraction (2, provider guidance)** — Schema support with downstream checks.
- **Summarisation (2, proxy)** — Office workflows suggest routine synthesis.
- **Code generation (2, benchmark)** — Strong repo score with endpoint caveat.
- **RAG / Q&A (2, proxy)** — Scientific QA is indirect evidence.
- **Agentic / multi-step (2, benchmark)** — Office workflows with supervised retries.

### Model 21

**GPT-OSS 20B** · `groq:openai/gpt-oss-20b`

OpenAI evaluates the 20B model separately on coding and Tau-Bench. The 120B results are not transferred.

[Source 1 · openai.com](https://openai.com/index/introducing-gpt-oss/) · [Source 2 · console.groq.com](https://console.groq.com/docs/structured-outputs) · [Source 3 · console.groq.com](https://console.groq.com/docs/models)

- **Chat (1, proxy)** — Short assistant responses.
- **Classification / extraction (2, provider guidance)** — Constrained routine schemas.
- **Summarisation (1, proxy)** — Short single-source summaries.
- **Code generation (1, benchmark)** — Narrow functions with tests.
- **RAG / Q&A (1, proxy)** — Simple lookup with evidence checks.
- **Agentic / multi-step (1, benchmark)** — Few-shot tool calls with explicit review.


