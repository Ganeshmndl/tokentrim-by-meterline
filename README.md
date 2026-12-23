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
