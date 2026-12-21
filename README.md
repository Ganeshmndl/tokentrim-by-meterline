# TokenTrim by Meterline

TokenTrim is a free web app for estimating how caching, batching, and model routing could reduce LLM API costs. It is for teams and developers who want to understand their AI workload before choosing where to optimize.

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). To deploy, import this repository into [Vercel](https://vercel.com/new) and deploy with the default Next.js settings.

Run the project checks with `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`.

## Environment variables

`NEXT_PUBLIC_APP_URL`

## Decisions

1. Draft workloads are stored in browser `localStorage` so they survive reloads without a backend; this keeps the Day 1 app private by default but ties the draft to one browser and device.
2. The form supports multiple workload lines so mixed usage can be described separately; this takes more user input than estimating from a single blended average.
3. Repeated-prefix and batchable shares are explicit percentages rather than inferred assumptions; this makes the inputs transparent but depends on the user estimating them.
4. Native form controls are used instead of a UI library to keep the bundle and dependencies small; the trade-off is custom layout and inline validation work.
5. Model options are clearly marked TODO and the valid form shows no dollar estimates; this avoids implying verified prices or savings before the Day 2 catalog and engine exist.

## Deployment

**Deployed URL:** TODO
