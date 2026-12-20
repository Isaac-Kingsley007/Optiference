# Go-to-market

## First user

Start with the founding engineer at a seed-stage B2B SaaS company that has shipped an AI support workflow. The triggering event is a monthly API bill that grows after the team adds nightly tagging or summarisation to an existing support bot. The engineer has usage totals but needs to decide whether to switch models, cache shared context, or move delayed traffic to batch. A likely search is “reduce LLM API costs for support chatbot and nightly classification”. This segment is a hypothesis. One startup participant was unfamiliar with caching and batch discounts, and the enterprise participant described cost spikes and latency complaints as reasons to revisit model choice. [Conversation 1](CUSTOMER_CONVERSATIONS.md#conversation-1) · [Conversation 3](CUSTOMER_CONVERSATIONS.md#conversation-3)

Lead with a worked comparison that readers can reproduce with request and token counts from their provider dashboard. Show caching and batching separately, explain the quality trade-off of a model switch, and link to the rates used. The startup participants raised trust and data visibility, and the enterprise participant wanted teams to prove the calculation with aggregate usage first. Keep results accessible before asking for email, and name the fields that become public when a user shares a report. [Conversation 1](CUSTOMER_CONVERSATIONS.md#conversation-1) · [Conversation 2](CUSTOMER_CONVERSATIONS.md#conversation-2) · [Conversation 3](CUSTOMER_CONVERSATIONS.md#conversation-3)

## First 100 users in 30 days

Count a user once when they complete a first report. The following is a zero-paid-budget target, with starting conversion assumptions to validate.

- Aim for 40 reports from 200 visits by publishing a worked example on Hacker News Show HN and then sharing a short comparison on r/LLMDevs where community rules allow it. Answer questions about cache and batch overlap in the discussion.
- Aim for 30 reports from 120 visits by sharing reproducible examples in the MLOps Community Slack and pitching a short practical teardown to the Latent Space newsletter. Newsletter coverage is uncertain. If the pitch gets no response, use the example in relevant community discussions.
- Aim for 30 reports from 100 visits through personal messages to founding engineers in the candidate’s existing network. Ask each tester to bring one real workload and pass the link to one teammate if it answers their question. Share a sample publicly so people can assess the tool without supplying their data.

A channel unique to Meterline would be a link in its own routing gateway’s usage dashboard. A customer who already routes through Meterline could use the numbers from that dashboard to start an assessment. This is a proposed distribution channel for the fictional vendor.

By the end of week one, target 100 qualified visits, 20 completed reports, five voluntary feedback replies and two requests to discuss implementation. Record the actual counts and common reasons people abandon the form before forecasting a second month.
