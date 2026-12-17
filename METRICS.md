# Metrics

The North Star is **weekly completed reports that users mark worth acting on**. A report counts when someone confirms their workload, sees a recommendation and marks a change they intend to test. Deduplicate by report ID. This captures value for a tool engineers may only use when a bill arrives or a workload changes. It also includes useful noncommercial outcomes, such as finding that the current configuration is already efficient. The usefulness confirmation is proposed for a later release.

Three inputs drive the metric:

1. **Editor start to report completion rate.** Track whether visitors who start the editor eventually calculate a report. Compare the manual and AI assisted paths.
2. **Actionable report share.** Track how many completed reports have a clear recommendation backed by usable pricing and quality evidence. Track unresolved requirements separately so they do not look like zero savings.
3. **Usefulness confirmation rate.** Ask one optional question about whether the user would test the recommendation or keep their current setup based on the report. Also measure how often the question is answered.

Instrument editor start, calculation success, the technical savings band, recommendation class, and the usefulness click first. Use coarse labels and avoid raw workload descriptions and contact information. Once consent and delivery are available, measure share and email actions separately from call interest, calls booked, and paid customers. A marked interest is an intent signal.

After the first 100 completed reports, change direction if fewer than 20 are marked worth acting on and at least 50 users answer the usefulness question. Review responses by task. If model quality is the main concern, narrow the first audience to a workload where a representative quality check is easy to run, such as extraction with a known schema.
