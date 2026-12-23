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
