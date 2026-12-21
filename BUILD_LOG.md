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

## Day 4 — 2026-12-18

**Hours worked:** 3

**Shipped today:**
- Saved versioned report snapshots in Neon and gave each saved report a public link that opens without login. The link shows models, usage volumes, and savings while keeping contact details and raw AI descriptions private.
- Configured Resend for optional report delivery after results are shown. The flow stores contact details separately, handles duplicate delivery requests, and asks for separate consent for price alerts.
- Added social link previews for Open Graph and X that show the estimated monthly savings.
- Verified locally that a fresh browser could open a shared report. Also checked missing links, preview privacy, and duplicate lead handling. The Milestone 4 commits were recorded after midnight IST on 19 December.

**Learned:**
- How to configure Resend with a sending key and sender address, and how the app's base URL determines where the report link in the email opens.

**Stuck on:**
- Choosing interview questions that get people to describe a real inference bill, explain what they have already tried, and say what evidence they would need before switching models.
- Deployment and end-to-end email delivery still need verification on the live site.

**Tomorrow:**
- Finish the remaining customer conversations, confirm approximate monthly spend and permission to publish quotes, and record what each conversation changed in the product.
- Test opening a public report and receiving its email in an authorised test inbox. Check that the email and social preview use the live URL.

## Day 5 — 2026-12-19

**Hours worked:** 1

**Shipped today:**
- Finished the remaining customer conversations and collected notes on how participants monitor LLM spending, choose models, and decide whether to trust a cost calculator.
- Identified two themes to carry into the write-up. Users want to know which data the app stores or shares, and teams need evidence that a cheaper model will handle their edge cases.

**Learned:**
- How to approach professionals for a short interview and ask about decisions they have actually made, such as how they chose their current model or what would make them switch.
- How to ask follow up questions and capture specific answers and direct quotes for the write-up.

**Stuck on:**
- Listening closely and taking notes at the same time. It was difficult to capture the exact wording of an answer while thinking about the next follow up.

**Tomorrow:**
- Turn the interview notes into three entries in `CUSTOMER_CONVERSATIONS.md`, including each participant's approximate spend, direct quotes, biggest surprise, and the product decision it informed.
- Run lint, type checking, tests, and the production build. Review the required submission documents and identify any missing evidence.
- Deploy the app and verify the live workload flow, public report links and previews, email delivery, and mobile Lighthouse scores.

## Day 6 — 2026-12-20

**Hours worked:** 3

**Shipped today:**
- Wrote up all three customer conversations in `CUSTOMER_CONVERSATIONS.md`, including reported LLM spend, direct quotes, and the product decisions each conversation informed. Used those findings to update the go-to-market, unit economics, and metrics documents.
- Fixed an intake failure exposed by a three-workload test. Gemini returned a quality value the app rejected and a model ID for a workload that named only a model family. I clarified the required JSON structure and when to leave a field blank, restricted the quality choices in Gemini's response schema, and added a regression test.
- Prepared the app for Vercel deployment. The interview and Gemini changes were committed after midnight IST on 21 December.

**Learned:**
- How to use a Zod error path to identify the exact workload and field that failed validation.
- How an explicit prompt example and a stricter response schema help Gemini return data the editor can accept. The server validator still checks rules such as whether a model belongs to the selected provider.

**Stuck on:**
- The Gemini response validation failure delayed deployment while I fixed and retested intake. A required security verification step also moved deployment to the next day.

**Tomorrow:**
- Deploy to Vercel and verify the live manual and AI intake flows, public report links, social previews, and email delivery.
- Finish the README, retrospective, and remaining submission documents. Capture screenshots and add the demo link.
- Check the live site and repository while signed out, verify CI and mobile Lighthouse results, and submit the Google Form before the deadline.

## Day 7 — 2026-12-21

**Hours worked:** 4

**Shipped today:**
- Deployed Optiference to Vercel. Verified that the manual calculator works without AI intake and that a shared report opens in an incognito window.
- Reviewed all 13 required documents and finished the README with setup instructions, three screenshots, and a short silent demo.
- Reduced the JavaScript loaded on the homepage by loading validation, calculation, and report code only when needed. The final live mobile Lighthouse run scored 91 for Performance, 100 for Accessibility, and 100 for Best Practices.
- Submitted the Credex Round 1 assignment.

**Learned:**
- How to use Lighthouse's blocking-time and JavaScript breakdown to identify work the browser can defer until a user needs it.
- How to present a software project for review by linking the live app, showing the main workflow in screenshots and a demo, and documenting the decisions behind the build.

**Stuck on:**
- Early Lighthouse runs fell below the Performance target. Next.js development tools affected the local run, and browser extensions appeared in a live trace. I reran the audit against the deployed app in a clean browser profile.

**Tomorrow:**
- Keep the submission confirmation, final Lighthouse report, and demo link available for review.
