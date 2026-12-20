# Metrics

The North Star is **weekly completed reports that users mark worth acting on**. A report counts when someone confirms their workload, sees the result and indicates that it helped them decide what to test or whether to keep their current setup. Deduplicate by report ID when a saved report exists and by a per-calculation identifier for anonymous results. This captures value for a tool engineers may only use when a bill arrives or a workload changes. The usefulness confirmation is proposed for a later release.

Three inputs drive the metric:

1. **Editor start to report completion rate.** Track whether visitors who start the editor eventually calculate a report. Compare the manual and AI assisted paths.
2. **Actionable report share.** Track how many completed reports have a clear recommendation backed by usable pricing and quality evidence. Track unresolved requirements separately so they do not look like zero savings.
3. **Usefulness confirmation rate.** Ask one optional question about whether the user would test the recommendation or keep their current setup based on the report. Also measure how often the question is answered.

Instrument editor start, calculation success, the technical savings band, recommendation class, and the usefulness click first. Given the startup participant's privacy concerns, use coarse labels and omit raw descriptions, prompts, and contact details from analytics. Include a reason such as “needs quality testing” in usefulness feedback because the enterprise participant identified regressions as a barrier to switching. Measure report shares and delivery separately from call interest, bookings, and paid customers. A marked interest is an intent signal. [Conversation 2](CUSTOMER_CONVERSATIONS.md#conversation-2) · [Conversation 3](CUSTOMER_CONVERSATIONS.md#conversation-3)

After the first 100 completed reports, change direction if fewer than 20 are marked worth acting on and at least 50 users answer the usefulness question. Review responses by task. If model quality is the main concern, narrow the first audience to a workload where a representative quality check is easy to run, such as extraction with a known schema.
