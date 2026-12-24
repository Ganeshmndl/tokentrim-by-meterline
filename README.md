# TokenTrim by Meterline

TokenTrim is a free web app for estimating how caching, batching, and model routing could reduce LLM API costs. It is for teams and developers who want to understand their AI workload before choosing where to optimize.

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Supabase setup

1. Create a Supabase project.
2. In the Supabase SQL editor, run `supabase/schema.sql`.
3. Create `.env.local` with the names and values from these required variables:

```text
NEXT_PUBLIC_APP_URL=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
```

`SUPABASE_SERVICE_ROLE_KEY` is server-only. All report writes and public reads use the Next.js server and never expose the key to the browser.

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Vercel deployment

Import the repository in Vercel. Add `NEXT_PUBLIC_APP_URL`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY` in Project Settings > Environment Variables. Set `NEXT_PUBLIC_APP_URL` to the deployed HTTPS origin after it is known. Use the default Next.js build settings.

**Deployed URL:** [https://tokentrim-by-meterline-gamma.vercel.app](https://tokentrim-by-meterline-gamma.vercel.app)

## Decisions

1. Draft workloads remain in browser `localStorage` for persistence across reloads.
2. Report creation validates and recomputes workloads on the server. Browser totals are never trusted.
3. Public report data is limited to report IDs, timestamps, validated workloads, and computed results.
4. Report lead-capture fields remain in the Supabase schema but are not selected or rendered on public pages.
5. Organic savings use model change, caching, and batch levers. Meterline's optional 20% committed-capacity line is always separate.
6. Hand-built CSS bars communicate lever values without a chart dependency.

## Day 4: plain-English intake and lead capture

The estimator now includes an optional plain-English workload intake above the manual form. It uses Groq's `openai/gpt-oss-20b` model only to extract fields. The extracted values are shown for review and are never used to calculate costs or create a report automatically. The manual form continues to work when AI is unavailable.

### Environment variables

Add only variable names and configure values in `.env.local` or Vercel:

```text
NEXT_PUBLIC_APP_URL=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
GROQ_API_KEY=
RESEND_API_KEY=
EMAIL_FROM=
```

`GROQ_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `RESEND_API_KEY` are server-only. `EMAIL_FROM` may be `onboarding@resend.dev` for Resend test mode.

### Intake protection

Plain-English intake allows 5 requests per IP per 10 minutes in memory. Serverless instances can reset that map, so the Supabase `intake_usage` table and `consume_intake_usage` function provide the daily hard backstop. The daily cap is 50 successful intake reservations per UTC day. This is a conservative cap chosen without inventing Groq pricing: actual model-input/output usage and provider billing must be verified separately before claiming a `$5/day` guarantee. If Supabase usage setup is unavailable, AI intake fails safely and the manual form remains usable.

Lead capture is optional and appears only after public report results. It updates private columns on the existing report row and never adds private fields to public report reads or metadata. Lead submissions are limited to 5 per IP per 10 minutes and include a honeypot.

### Email behavior

Resend email is attempted only after lead details are saved. The UI and API report whether email was sent, unavailable, or restricted by test mode. `onboarding@resend.dev` is test mode: delivery may be limited to the Resend account owner and is not a guarantee to arbitrary visitors.

Real-visitor email delivery requires a verified sending domain in Resend. A `vercel.app` subdomain cannot be domain-verified in this setup, and no domain or DNS changes are included.
