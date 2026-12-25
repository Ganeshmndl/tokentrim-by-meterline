# Product Metrics

## North Star

**Verified savings identified per report created.** "Verified" means the result comes from the deterministic engine using user-reviewed workload inputs and the official-price catalog checked 2026-12-22. It does **not** mean realised savings or a guaranteed bill reduction.

This north star fits an episodic bill-check tool more than daily active use: it measures value delivered when a user examines a workload, while remaining neutral about visits or registrations.

**No traffic or conversion data exists yet.** Baselines must be treated as targets to test, not results.

## Exactly three input metrics

1. **Report completion rate**
   - Numerator: report-created events.
   - Denominator: intake/manual form started events.
   - Interpretation: whether users complete the current workload flow.

2. **Share rate per report**
   - Numerator: reports with at least one copy-link or share action.
   - Denominator: reports created.
   - Interpretation: whether users take a report into a team or customer conversation.

3. **High-saving lead capture rate**
   - Numerator: lead-capture submissions for reports with headline monthly saving greater than $50.
   - Denominator: reports created with headline monthly saving greater than $50.
   - Interpretation: whether optional capture converts interest with meaningful identified savings.

## Funnel

1. **Landing visit**
2. **Intake/manual form started**
3. **Report created**
4. **Report shared**
5. **Lead captured**
6. **Call booked — future/manual, [VERIFY]** until an implementation or tracked CRM step exists.

The primary system should track aggregate movement, then diagnose drop-off before expanding channels.

## Guardrails

- **Private fields on public report:** must remain 0.
- **Intake cap hits:** monitor 5/IP/10-minute and 50/day hard-cap outcomes.
- **Intake validation failure rate:** malformed or rejected structured output plus Zod failure.
- **Honest email failure/test-mode rate:** unavailable, restricted, and other email statuses returned after a lead save.
- **Report creation error rate:** valid submissions that cannot become Supabase reports.

## Instrumentation order

Do not include email, company, role, raw plain-English text, or any private field in analytics properties.

1. `landing_visit` — properties: `source`, `campaign`, `device_type`.
2. `workload_form_started` — properties: `mode` (`manual` or `intake`), `workload_count`.
3. `intake_submitted` — properties: `character_bucket`, `outcome` (`success`, `fallback`, `rate_limited`, `validation_error`, `timeout`).
4. `report_created` — properties: `workload_count`, `saving_band`, `chosen_path` (`downgrade`, `routing`, `none`), `pricing_checked_date`.
5. `report_link_copied` — properties: `surface` (`report_page`, `report_action`).
6. `lead_submitted` — properties: `saving_band`, `email_status`, `honeypot_passed`.
7. `call_booked` — manual/CRM event, [VERIFY], with `saving_band` and source only.

Use coarse saving bands rather than exact spend or private account values.

## Direction-changing thresholds

The following are hypotheses to test:

- If fewer than 10% of completed reports show at least $50/month identified saving, investigate the catalog, routing assumptions, workload mix, and ICP.
- If share rate remains below 2% after 100 reports, improve the report's team usefulness and prompt rather than assuming awareness is the issue.
- If lead capture among reports above $50/month saving remains below 5%, validate whether users need more proof, a better follow-up, or a no-email sharing workflow.

## Explicitly rejected metric

Daily active users are not the main metric. LLM bill checks are episodic, so daily engagement would reward repeated low-value activity rather than a verified workload review.
