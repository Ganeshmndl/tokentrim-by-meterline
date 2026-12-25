# Unit Economics

## Pricing tags

- **Actual:** verified code and reported values.
- **Assumption:** a deliberately labelled planning input.
- **[VERIFY]:** unconfirmed information requiring investigation.

## Worked sample

**Actual:** GPT-6.3 Astra, 50,000 requests/month, 1,200 input tokens, 400 output tokens, Chat, good-enough quality, 60% repeated prefix, and 20% batchable produce:

- Current: **$1,280.00/month**
- Organic optimised: **$15.71/month**
- Organic saving: **$1,264.29/month**
- Meterline additional line: **$3.14/month**
- Spend after Meterline: **$12.57/month**

The $3.14 Meterline line is 20% of $15.71, not 20% of $1,280. It is separate from the organic saving and is not double-counted.

## Illustrative fee model

**Assumption:** Meterline charges 10% of verified monthly organic saving for 12 months.

For the sample: `10% x $1,264.29 = $126.43/month`. Over 12 months: `$126.43 x 12 = $1,517.15` per converted sample-size customer. This is not real pricing or revenue.

## Customer acquisition cost

No paid ads are planned for the first 30 days.

- **Direct founder outreach — Assumption:** 30 minutes of founder time per qualified conversation. Qualified-conversation CAC is founder labour cost divided by conversations, but founder hourly cost is [VERIFY].
- **Community posts — Assumption:** 2 hours of founder time per post. CAC depends on reports, leads, calls, and customers generated; none are claimed yet.
- **Shareable report loop — Assumption:** near-zero marginal cash CAC, excluding founder time to maintain the product and follow up.
- **Meterline onboarding/renewal — Assumption:** incremental founder or account-team time may be low where the bill check fits an existing review, but attribution and capacity cost are [VERIFY].

No market CAC benchmark is assumed.

## Customer value and margin

One sample customer has **$1,517.15 assumed 12-month fee revenue**. Gross margin is [VERIFY] because capacity cost and support cost are unknown.

| Gross margin assumption | 12-month gross profit |
|---|---:|
| 50% — Assumption | $758.58 |
| 80% — Assumption | $1,213.72 |

Formula: `monthly fee x 12 x gross margin`.

## Conversion sensitivity

Funnel calculation: `expected customers = reports x report-to-customer conversion rate`. A call-booking stage can be added as an intermediate assumption, but this model does not claim one.

| Reports created | 1% conversion: customers / monthly fee revenue | 2%: customers / monthly fee revenue | 5%: customers / monthly fee revenue |
|---:|---:|---:|---:|
| 1 | 0.01 / $1.26 | 0.02 / $2.53 | 0.05 / $6.32 |
| 10 | 0.10 / $12.64 | 0.20 / $25.29 | 0.50 / $63.22 |
| 100 | 1 / $126.43 | 2 / $252.86 | 5 / $632.15 |
| 1,000 | 10 / $1,264.30 | 20 / $2,528.60 | 50 / $6,321.50 |

Monthly revenue uses the sample fee of $126.43. Decimal customers are expected values, not fractional real customers.

## $1M ARR pathway

**Actual formula:** required paying customers = `$1,000,000 / ($126.43 x 12) = 659` customers, rounded up.

Required reports are:

- **1% conversion — Assumption:** 659 / 0.01 = 65,900 reports
- **2% conversion — Assumption:** 659 / 0.02 = 32,950 reports
- **5% conversion — Assumption:** 659 / 0.05 = 13,180 reports

This scale is not proven. It would require large report volume, larger customers than the sample, a higher fee, or positive Meterline capacity margin.

## Cost risks

Vercel, Supabase, and Resend free tiers are actual for the build today, but production limits and scale pricing are [VERIFY]. Groq intake has a 50-successful-request-per-UTC-day hard cap; its exact unit price and guaranteed spend are [VERIFY]. The 50/day cap is not a $5/day or other dollar guarantee. The sample's saving is unusually large because of a frontier-to-cheap-model downgrade and may not represent a typical workload.

Before charging, validate quality tiers, confirm prompt-level equivalence, and obtain customer confirmation of realised savings. Tier and benchmark judgments remain [VERIFY] where direct evidence is unavailable.
