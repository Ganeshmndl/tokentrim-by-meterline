# Automated Tests

## Test files

| File | Coverage | Verified test count |
|---|---|---:|
| `lib/workload-schema.test.ts` | Draft restoration, valid workload parsing, share bounds, required numbers, and at least one workload | 7 |
| `lib/cost-engine.test.ts` | Current cost, downgrade/routing choice, post-routing caching, batch after caching, no-double-count identity, absent levers, efficient model behavior, Meterline separation, and multi-line totals | 10 |
| `lib/reports.test.ts` | Public-field stripping, server recomputation, low-savings detection, and reconcilable report lever totals | 4 |
| `lib/intake.test.ts` | Valid structured intake, invalid catalog/task/share rejection, inferred-field mapping, and manual fallback | 4 |
| `lib/lead-schema.test.ts` | Invalid/valid email and optional lead fields | 1 |
| `app/components/workload-form.persistence.test.tsx` | Saved-draft restoration and persistence of edits, add, and remove | 2 |

**Total: 29 tests**, verified by the `npm test` run. There is no coverage command or measured coverage percentage.

## Run commands

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

Package scripts also support `npm run dev` for local interaction, but it is not a formal verification command.

## Brief requirement mapping

- **Minimum 8 tests:** satisfied by 26 verified test cases across six files.
- **At least 5 cost-engine tests:** `lib/cost-engine.test.ts` contains 10 tests, including base cost, downgrade, routing, caching, batching, no-double-count, missing levers, efficient models, Meterline, and totals.
- **Lever no-double-count proof:** `lib/cost-engine.test.ts` test `"holds no-double-count identity within $0.01 for routing+caching+batch"` proves `current - organic` equals the attributed model-change, caching, and batch savings.
- **At least 2 LLM-output validation tests:** `lib/intake.test.ts` `"accepts valid structured intake output"` and `"rejects invalid catalog, task, or share values"` cover valid and invalid structured output.

## Covered areas

- Workload draft and submitted Zod validation
- Cost engine routing/downgrade and lever arithmetic
- Report recomputation and public privacy
- Intake schema and inferred field mapping
- Lead email and optional fields
- Browser localStorage restore/edit/add/remove behavior

## Honest gaps

- Live Groq structured extraction is not tested.
- Live production Resend delivery to arbitrary visitors is not tested.
- Browser E2E is absent.
- Lighthouse and accessibility audits are absent.
- Share-preview metadata and rendered OG image inspection are absent.
- Live abuse/load testing and serverless per-IP behavior are absent.
- Coverage percentage is not measured.
