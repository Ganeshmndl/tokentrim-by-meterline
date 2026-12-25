# Landing Page Copy

## Hero

**Headline:** Cut LLM costs, keep quality.

**Subheadline:** Compare model routing, caching, and batching against your real workload—before scaling your next AI feature.

**Primary CTA:** Estimate my savings

**Secondary CTA:** View a sample report

**Proof block:** Built from official provider pricing checked 2026-12-22. The numbers in this product are sample estimates, not guaranteed savings.

## What it does

Describe one or more workloads manually or paste a plain-English description. TokenTrim shows a monthly and annual estimate, separates model-change, caching, and batch savings, and labels an optional 20% Meterline committed-capacity effect separately.

## FAQ

1. **Is my data stored?** A draft stays in browser localStorage. When you create a report, the validated workload and recomputed result are stored in Supabase. Optional email, company, role, and spend band are private lead fields and are not selected or rendered on the public report.

2. **How accurate is this?** Prices come from the verified provider catalog checked 2026-12-22. The server recomputes deterministic estimates from user-reviewed inputs, but actual savings depend on tokens, task quality, repeated-prefix and batch assumptions, and provider behavior. It is not a guaranteed monthly bill or realised saving.

3. **Does plain-English intake calculate my report?** No. Groq openai/gpt-oss-20b only extracts fields for your review, and strict structured output plus Zod validation constrain them. The system never uses AI for cost math or automatic report creation.

4. **What happens if AI intake is unavailable?** The app shows a manual-entry fallback. The 2,000-character limit, per-IP limit, timeout, and server safeguards apply, and you can still complete the form without AI.

5. **Can I share my report privately?** Yes. Reports receive shareable URLs and dynamic preview images showing savings. Public reports expose only the report ID, timestamp, workload, and computed result; private lead fields stay out of public reads and OG images.

## Naming

**Naming note:** TokenTrim collides with existing LLM-cost tools, including a VS Code extension and PyPI package. Resolve the brand or rename before public launch.
