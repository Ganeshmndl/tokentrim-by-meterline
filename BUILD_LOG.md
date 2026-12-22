## Day 1 — 2026-12-21

**Hours worked:** 2
**Shipped today:** Created public GitHub repo tokentrim-by-meterline. Scaffolded Next.js + TypeScript + Tailwind app with ESLint and Vitest. Built landing page (hero, how-it-works, FAQ with "Is my data stored?" and "How accurate is this?", fictional-company footer) and a multi-line workload form with Zod validation, add/remove workload lines, localStorage persistence across reloads, and a placeholder preview. Added README with Decisions section, CI workflow (lint, typecheck, tests on push to main), .env.example and .gitignore. Verified manually: two workloads validate and preview; draft survives refresh.
**Learned:** Model names and prices must be verified against official pricing pages before coding the engine, so Day 1 uses clearly marked TODO placeholder models. Also, opening the dev site via 127.0.0.1 blocks Next.js dev JavaScript (allowedDevOrigins), making buttons look dead; localhost works. Validation error messages like "received NaN" are developer language and need user-friendly wording.
**Stuck on:** NVIDIA Nemotron endpoint via OmniRoute returned DEGRADED errors in VS Code chat; switched to another model. Form appeared broken (Add button dead, data lost on refresh) until I found the 127.0.0.1 vs localhost issue and stopped testing in a private window.
**Tomorrow:** Verify the 18-model pricing catalog from official provider pages (PRICING_SOURCES.md, MODEL_TIERS.md), then build the deterministic cost engine with Vitest tests, including the no-double-count identity test.

## Day 2 — 2026-12-22

**Hours worked:** TODO (I will fill honestly)
**Shipped today:** Added the 17-model verified catalog, deterministic model/routing/caching/batching cost engine, Vitest coverage, real provider-grouped workload model choices, friendly validation, live cost preview, pricing source documentation, and model tier documentation.
**Learned:** Routing and caching must be calculated on each model segment; the no-double-count identity depends on preserving full precision until cents are only used for display.
**Stuck on:** None reported.
**Tomorrow:** results page, shareable URL + OG image, deploy to Vercel.
