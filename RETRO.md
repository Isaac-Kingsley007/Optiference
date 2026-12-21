# Retrospective

## 1. What was the hardest bug, and how did you find and fix it?

The hardest bug was getting Gemini intake to work from the editor through to the editable workload form. The browser showed a 502, and the server initially logged only “Gemini request failed.” I first needed to establish where the request was failing. Logging the HTTP response showed that Gemini itself was returning a 400. I temporarily tested the model connection separately from the rate-limit and budget checks so I could isolate the failure. The API key I had configured was wrong. After correcting it, I confirmed that Gemini could respond.

A longer test then exposed a second failure. The provider returned structured JSON, but Zod rejected the quality value for one workload and the model ID for another. The app showed the same generic 502 for both failures, even though this request had reached Gemini and received a response. We made the prompt more explicit and tightened the provider schema for the quality field. The revised extraction worked in a live test. I learned to check provider HTTP errors and application validation errors separately before changing either the integration or the prompt.

## 2. What decision did you reverse, and what changed your mind?

I initially accepted a limit of four AI intake attempts per IP every 15 minutes. The app is public, and I wanted to give one visitor a small share of the available requests while we learned how people used it. I also kept a separate shared daily spending cap because requests from multiple IPs draw from the same Gemini key.

That limit caused friction during live debugging. I needed several attempts to isolate the API key problem, and the editor made me wait between rounds of testing. Separately, failed calls with uncertain charges could leave reservations in the daily budget, which made it important to understand which guard had blocked each attempt. The concrete change was to keep four attempts per IP and shorten the counting window to five minutes. This gave a visitor more chances to correct a description or retry a transient problem while preserving the shared $5 daily budget.

The lesson was that the per-IP limit and the spending cap serve different purposes. I can adjust how quickly one visitor gets another attempt while keeping the spending calculation conservative for the whole app.

## 3. How did the intake prompt evolve?

The first prompt asked Gemini to turn a plain-English description into up to four structured workloads. It listed the supported providers, tasks, quality choices, and model IDs. Each field had a source and value, so the editor could distinguish stated values, estimates, and missing details. The JSON schema sent to Gemini restricted the overall structure, but its generic value field still accepted any string.

I tried a description with three workloads: a support chat, a nightly classification job, and a code assistant described only as “our GPT-6 model.” The first workload described the quality requirement as good enough, with a condition about checking the answers. Zod rejected the quality value Gemini produced. It also rejected the third workload’s model ID because the description did not identify an exact variant. The entire extraction failed even though other fields were usable.

The revised prompt spells out the nine required fields and gives examples of the exact quality string and the missing-value object. It explicitly tells Gemini to leave a family-only name blank and continue with the other fields. We also restricted the provider’s quality schema to the allowed labels or null. Zod still validates the final response, and the user still reviews it before the engine calculates any costs.

## 4. How did you use AI coding tools, and what did you verify yourself?

I used Codex throughout the build to turn the Credex brief into milestones and to implement much of the application. I delegated the catalogue validation, deterministic cost engine, workload editor, Gemini integration, report and sharing flows, tests, and first drafts of technical documentation. I reviewed work in small batches and asked for focused commits so I could see what each change delivered.

I used the engine’s tests to check the arithmetic and double-counting cases. I also ran the app myself, tried Gemini with a real description, and supplied the failure logs when the request returned a 502. That gave us evidence to work from. For the customer research and build log, I supplied the interviews and my own notes about the work.

One implementation choice I caught was how Codex used Tailwind. It had put Tailwind utilities into global CSS classes with `@apply`. That did not match the convention I wanted for the project, so I asked it to move those utilities directly into the components and keep only shared theme variables in the stylesheet. The incident reminded me that I still needed to inspect the code even when the feature looked right on screen.

## 5. How would you rate your work?

- **Discipline: 8/10.** I worked through the milestones in order, kept a dated build log, and used focused commits for distinct changes. Completing release documentation earlier would have left more time for the final handoff.
- **Code quality: 9/10.** Pricing, recommendations, and input validation have clear boundaries. Tests cover interactions that are easy to get wrong, including overlapping discounts and unknown rates. The intake path could be more resilient when a single extracted field fails validation.
- **Design sense: 8/10.** The report puts current cost, proposed cost, and savings up front, with calculation details and sources available when someone wants to inspect them. I would use more observed mobile sessions to see where people hesitate.
- **Problem-solving: 10/10.** I separated the Gemini connection problem from the later schema failure and used the logs and live requests to work through each one. I also worked through why GitHub Actions needed generated route types even though type-checking passed locally.
- **Product thinking: 8/10.** I kept the estimate accessible without a login and used interviews to connect privacy and model quality concerns to product decisions. I still need real usage data to validate the target audience and commercial assumptions.
