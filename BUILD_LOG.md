## Day 1 — 2026-12-21

**Hours worked:** 2
**Shipped today:** Created public GitHub repo tokentrim-by-meterline. Scaffolded Next.js + TypeScript + Tailwind app with ESLint and Vitest. Built landing page (hero, how-it-works, FAQ with "Is my data stored?" and "How accurate is this?", fictional-company footer) and a multi-line workload form with Zod validation, add/remove workload lines, localStorage persistence across reloads, and a placeholder preview. Added README with Decisions section, CI workflow (lint, typecheck, tests on push to main), .env.example and .gitignore. Verified manually: two workloads validate and preview; draft survives refresh.
**Learned:** Model names and prices must be verified against official pricing pages before coding the engine, so Day 1 uses clearly marked TODO placeholder models. Also, opening the dev site via 127.0.0.1 blocks Next.js dev JavaScript (allowedDevOrigins), making buttons look dead; localhost works. Validation error messages like "received NaN" are developer language and need user-friendly wording.
**Stuck on:** NVIDIA Nemotron endpoint via OmniRoute returned DEGRADED errors in VS Code chat; switched to another model. Form appeared broken (Add button dead, data lost on refresh) until I found the 127.0.0.1 vs localhost issue and stopped testing in a private window.
**Tomorrow:** Verify the 18-model pricing catalog from official provider pages (PRICING_SOURCES.md, MODEL_TIERS.md), then build the deterministic cost engine with Vitest tests, including the no-double-count identity test.

## Day 2 — 2026-12-22

**Hours worked:** 2
**Shipped today:** Verified 17-model pricing catalog on official provider pages (checked 2026-12-22), deterministic cost engine (downgrade vs routing, per-segment caching, batch, Meterline 20% separate line), Vitest coverage including no-double-count identity, real provider-grouped models in form, friendly validation messages, live cost preview verified by hand ($1,280.00 -> $15.71 sample), PRICING_SOURCES.md and MODEL_TIERS.md with honest gaps (DeepSeek only 2 models, Groq Llama Contact Sales so open-weight via Together).
**Learned:** Routing and caching must be calculated per model segment; full precision until display rounding keeps the attribution identity exact. AI research output must be checked against official pages before use.
**Stuck on:** Copilot's own pricing research was a generation outdated (GPT-5.5, Opus 5.5, Gemini unverified) and was rejected; used manually verified official-page data instead. CI went red once because an updated test file was left uncommitted; fixed by committing it.
**Tomorrow:** Results page, shareable URL + OG image, deploy to Vercel.

## Day 3 — 2026-12-23

**Hours worked:** 1.5
**Shipped today:** Added server-validated Supabase report creation, public shareable report pages, recomputed workload breakdowns, CSS lever bars, separate Meterline 20% display, copy-link UX, dynamic report metadata and OG images, privacy-safe report reads, and focused report tests. Created the Supabase project in Mumbai, ran the reports schema with RLS and server-only grants, and verified the sample report locally: $1,280.00 current spend, $15.71 optimised spend, and $12.57 after Meterline's separate reduction.
**Learned:** Public report snapshots should contain only public workload and computed result data, while lead-capture fields remain excluded from server reads and rendered output. With automatic API access disabled, the schema must explicitly revoke public roles and grant the server role the minimum required table access.
**Stuck on:** The first Meterline display showed the $3.14 additional saving without clearly stating the resulting $12.57 monthly spend; fixed the wording and verified it locally. Live OG preview still needs verification after Vercel deployment.
**Tomorrow:** Plain-English AI intake, lead capture, email follow-up, and abuse protection.

## Day 4 — 2026-12-24

**Hours worked:** 1.5
**Shipped today:** Added plain-English Groq intake using openai/gpt-oss-20b with strict structured output and Zod validation, prefill/review flow with inferred-field markers, per-IP rate limits, a Supabase daily intake counter with a 50-request hard cap, optional private lead capture after public report results, and honest Resend email status with report-link fallback. Verified on localhost: the exact sample filled GPT-6.3 Astra, 50,000 requests, 1,200 input tokens, 400 output tokens, Chat, good-enough quality, 60% repeated prefix, and 20% batchable; lead details saved, email arrived from onboarding@resend.dev, and private lead fields stayed off the refreshed public report. Added PROMPTS.md, focused validation tests, Supabase usage-counter SQL, and Day 4 documentation.
**Learned:** Structured extraction can fill a draft without becoming cost authority: catalog validation, deterministic cost code, and user review must remain separate. Resend sending-access keys are enough for this app, and test-mode email must be described honestly because onboarding@resend.dev cannot email arbitrary visitors without a verified domain.
**Stuck on:** Real-visitor email delivery is limited by Resend test mode until a custom domain is verified; a vercel.app subdomain cannot be domain-verified. The app saves the lead, shows the report link, and reports restricted delivery honestly instead of claiming success. Customer conversations are still the biggest open risk.
**Tomorrow:** Polish responsive and accessibility details, run Lighthouse/mobile checks, finish business documentation, and complete customer conversations.

## Day 5 — 2026-12-25

**Hours worked:** 0.5
**Shipped today:** Created GTM.md, UNIT_ECONOMICS.md, LANDING_COPY.md, METRICS.md, ARCHITECTURE.md, and TESTS.md; added this Day 5 build-log entry. No application code or tests were changed.
**Learned:** The real product supports a focused GTM plan, a shareable report loop, private lead capture, and a deterministic cost engine. Verified business documentation should separate actual sample math, assumptions, and [VERIFY] items rather than inventing customer, traffic, or revenue results.
**Stuck on:** Customer conversations are unconfirmed, and production lead-email delivery remains [VERIFY] until a verified sending domain is added.
**Tomorrow:** Prepare CUSTOMER_CONVERSATIONS.md from real replies or an honest outreach note, update RETRO.md, gather README screenshots/demo/polish, complete a final deliverables check, and prepare for submission.
