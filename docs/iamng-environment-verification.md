# IAM.ng Founder Environment — Read-only Verification (2026-12-03)

No records were created, modified or deleted.

- Organisation: `cb252acf-cd28-4100-9863-0153f3e48663` ("iam", Africa/Lagos, wake 05:00, active)
- Account: user `0a12b82d-bdcd-48b9-83fe-32e66621e1ab` (profile "onome"); role **owner**, status **active**; platform role admin. Email not readable from sandbox role (auth schema denied) — confirm in-app.
- Businesses (both "iam", SaaS, Pre-revenue, owned by the same user, not archived):
  - `3a8c9b0d-7d81-491c-9293-dd2dbe0b3915` — primary: 19 mentions (all `new`), 1 task, 1 monitor keyword
  - `7012d476-af5f-437f-812c-133cf3a0bd8b` — duplicate, no activity
- Business Brain: goals only; products/services, customers, competitors, country, location empty; 0 knowledge sources.
- Agent settings: one org-level row (scout enabled, no custom prompt); no pauses.
- History: 0 executions, 0 briefs, 0 opportunities.
- Side-effect exposure: 0 automation workflows, 0 service credentials for this org; dispatch mode `legacy`; replies are drafts only.

Readiness: READY WITH CAVEATS — choose target business; sparse Business Brain will limit output quality; email to be confirmed.

## Controlled run 1 — Avery (2026-12-03 12:30 UTC) — FAILED, stopped

- Avery `bf0afd20-eaa9-48a4-9508-576de63b1dab` failed/BRIEF_FAILED (35.1 s); delegated Rhea `d042ab10-fab9-49be-8e25-246223973087` failed/AI_FAILED (34.8 s).
- Cause: Rhea's structured AI output could not be parsed (SDK warning: JSON schema response format unsupported). Gateway call itself succeeded: log `01a23be2-b1ef-7158-acf8-a7d8b6573970`, 1,990 in / 2,651 out tokens, 0.045735 credits.
- Search: Firecrawl queries ran (results reached the AI step); credit usage not reported by code.
- Brief claim released as `failed`; Scout cooldown until 12:45:33 UTC.
- Business records: fingerprints identical before/after. New rows: 2 internal `agent.execution.failed` events, 2 agent-to-agent messages; 0 new deliveries; dispatch `legacy`.
- Rhea and Nova standalone tests not run.
