# Architecture

## Stack choices

- **Next.js App Router:** server components, route handlers, metadata, and generated OG images keep public report and server data handling close together. Trade-off: Next.js/serverless runtime assumptions need deliberate cache and scaling decisions.
- **TypeScript:** validates contracts across browser, routes, and report snapshots. Trade-off: runtime Zod checks are still required at boundaries.
- **Tailwind CSS:** fast existing application styling in this build. Trade-off: custom UI components still require accessibility and responsive testing.
- **Zod:** strict workload, lead, and intake validation. Trade-off: AI output must still be safely parsed and can fail.
- **Vitest:** focused deterministic and component tests with no browser setup dependency in most suites. Trade-off: it does not replace live provider or browser E2E coverage.
- **Supabase Postgres:** stores reports and the daily intake counter without an application database server. Trade-off: RLS/service-role configuration and scale limits require review.
- **Groq:** extracts plain-English workload fields with a server-only key. Trade-off: latency, provider availability, exact pricing, and structured-output behavior need monitoring.
- **Resend:** attempts optional follow-up email. Trade-off: test mode currently restricts arbitrary-visitor delivery.
- **Vercel:** hosts Next.js, route handlers, and OG generation. Trade-off: in-memory limits and serverless caching do not provide durable global state.

## System diagram

```mermaid
flowchart LR
  B[Browser] -->|manual form| M[Zod preview]
  B -->|plain-English text| I[POST /api/intake]
  I --> G[Groq strict JSON schema]
  G --> Z[Zod validation]
  Z -->|form prefill only| B
  M --> E[Deterministic cost engine preview]
  B -->|POST workloads| R[POST /api/reports]
  R -->|server validate/recompute| E
  E --> S[(Supabase reports)]
  S --> P[Public /report/id]
  P --> O[Dynamic OG image]
  P -->|optional lead| L[POST /api/reports/id/lead]
  L --> S
  L --> Q[Resend attempt]
  Q -->|honest status| P
```

## Data flow

The browser can persist incomplete drafts in `localStorage`. Plain-English text is sent to `/api/intake`; the server asks Groq `openai/gpt-oss-20b` for strict structured output, then validates it with Zod. The returned fields only prefill the manual form for review. The browser preview uses the deterministic engine, but `/api/reports` validates and recomputes again before inserting a report in Supabase.

The public report route selects only `id`, `created_at`, `workload`, and `result`. The OG image separately reads the public result. Optional lead capture validates and updates private report fields, then attempts a Resend message and returns an honest status.

The manual flow bypasses intake entirely: browser Zod validation creates preview totals, and report creation still performs server validation and recomputation.

## Privacy and database boundaries

`reports` stores workload, result, and private `email`, `company_name`, `role`, and `spend_band` fields. Public reads use an explicit select list and `getPublicReport`, so private columns are not returned or rendered. Supabase RLS is enabled and public/anon table access is revoked. Grants for report insert/select/update and intake usage are limited to `service_role`.

The intake usage table is protected similarly, with a service-role-only function that atomically increments the daily counter under the configured limit. The service-role key is server-only. The browser receives no key or private lead field.

## Bounding cost and latency

The Groq key is read only server-side. Intake text is limited to 2,000 characters, Groq requests have a 15-second timeout, per-IP limits allow 5 requests/10 minutes, and Supabase provides a 50-request/UTC-day hard cap. Invalid output, missing configuration, timeout, provider failure, and cap conditions fall back to manual entry. AI only extracts fields; no AI provider participates in cost math or report creation.

Exact Groq unit pricing and guaranteed daily dollar spend are [VERIFY].

## 10,000 reports/day

This scale would require changes, not currently claimed features:

- Replace per-instance in-memory rate limits with a shared store or edge KV/Upstash.
- Queue lead email and add retry/dead-letter handling.
- Cache the catalog and pricing snapshot, with scheduled refreshes.
- Add report retention/deletion policy and database indexes.
- Add provider, route, database, and email observability with cost alerts.
- Enable abuse detection and stronger bot controls.
- Verify a production sending domain and leave test mode.
- Generate/cache OG images or move previews to a CDN strategy.
- Run load testing and set serverless/Supabase concurrency limits.

## Known limits

Resend remains in test mode on `onboarding@resend.dev`, so delivery to arbitrary visitors is unverified and a `vercel.app` subdomain cannot be domain-verified. Per-IP maps reset with serverless instances. The pricing catalog needs scheduled refresh because official terms change. Some tier assignments include judgment where direct per-task benchmarks were unavailable.
