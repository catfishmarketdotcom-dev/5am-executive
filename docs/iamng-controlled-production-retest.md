# IAM.ng controlled production retest — 2026-12-03

## Scope and approval

Approved target only: organisation `cb252acf-cd28-4100-9863-0153f3e48663`, business `3a8c9b0d-7d81-491c-9293-dd2dbe0b3915`. The signed-in account was verified as `onomeapoe@gmail.com` (user `0a12b82d-bdcd-48b9-83fe-32e66621e1ab`). The empty duplicate business was not used.

Restrictions preserved: no Fuur.ai provisioning, no public replies or external communications, no new automations/webhooks/delivery, no reset of Rhea's cooldown, no deletion/reset of business records. Production dispatch remains `legacy`; P5.6 remains NOT ACCEPTED.

The controlled actions were executed through the signed-in preview using the MAIN production backend and real IAM.ng records. The app was not published or redeployed during this retest.

## Pre-retest baseline

- 19 mentions; fingerprint `de769a51987606c0c47cc3bfe56ad5f5`.
- 2 existing reply drafts; fingerprint `a549e7e4318cbc6c8f3129866790e4ba`.
- 1 existing manually edited task (`fd4c8580-4f53-4cbf-9788-608e1cb843f1`); aggregate fingerprint `e9420f55b5d48e1c485c689499d8a396`.
- 1 monitoring keyword; fingerprint `228eeed864db2cd3cc6562e73080a17c`.
- Business record fingerprint `81bc743a7156ecc8721a79ee3859a017`.
- 0 briefs, 0 opportunities, 2 historical failed executions from the first Avery attempt.

## Implementation evidence

- Root cause: the captured Rhea gateway response was a bare array with no `opportunities` envelope and no `category` fields. The previous consumer expected an object produced through the provider's structured-output mode.
- `src/lib/structured-output.ts`: shared plain-JSON extraction, narrow trailing-comma handling, transport normalisation and schema validation.
- `src/lib/provider-usage.ts`: measured AI/search counts and explicit `provider_reported` / `estimated` / `unknown` cost states.
- `src/lib/scout.server.ts`, `src/lib/briefs.server.ts`, `src/lib/social.server.ts`: explicit output contracts and shared validation before persistence; standalone Rhea/Nova now use native run history.
- `src/lib/orchestrator.server.ts`, `src/lib/orchestrator.functions.ts`, `src/routes/_authenticated/dashboard.conversations.tsx`: per-run usage recording and display.
- `docs/agent-output-contract.md`: documented consumer contract.
- Migration `0018_agent_execution_provider_usage.sql`: additive `provider_usage` column and scope-checked recording RPC. No production records were deleted or overwritten by the migration.

### Automated tests

- Full non-production regression: **104 passed, 0 failed, 217 assertions, 9 files**.
- New response-contract coverage: valid plain JSON, fences, surrounding text, trailing commas, missing required fields, invalid JSON, empty responses, unexpected structures, gateway errors/timeouts, malformed-response persistence prevention for both Rhea and Nova, native run/usage recording, provider-reported search usage and unknown costs.
- Malformed model output returns `AI_OUTPUT_INVALID` with a safe reason; provider transport failures remain `AI_FAILED`.
- Latest preview build: **build OK**.

## Controlled run 1 — Avery: PASS

- Execution: `bee06b44-e48e-4e1d-a23b-a38b494d84f1`.
- Started `2026-12-03 12:53:21.673517 UTC`; completed `12:54:22.816990 UTC`; duration **61,143 ms**.
- Outcome: `success`; brief `8a13bd85-0377-405c-ab4a-8040ff4cb56d` for Lagos business date `2026-12-03`.
- Created: 1 brief, 3 sourced opportunities and 4 proposed tasks. Existing task fingerprint remained `e9420f55b5d48e1c485c689499d8a396`.
- Delegated Rhea execution `4a63d873-8d5e-4fef-823a-53c6ae2beb54`: success, 43,155 ms, 4 search requests / 16 results, 3 qualified signals.
- Nova brief-read execution `16198fe6-0e0c-47e7-a0eb-9ff108316dde`: success, 118 ms; supplied 8 existing inbox mentions and made no provider calls.
- Five unavailable agents were explicitly recorded `unavailable` / `NOT_IMPLEMENTED`, not simulated.

### Avery AI and search consumption

- Rhea AI log `01a23bf7-8c2c-78dd-84e9-4c77c60df3d5`: 1,864 input + 2,683 output tokens; **0.045837 credits** actual gateway cost.
- Avery AI log `01a23bf8-1e3d-70e9-ba89-a5a0e165d30e`: 1,446 input + 1,997 output tokens; **0.034293 credits** actual gateway cost.
- Total for this Avery run: **0.080130 credits** actual AI cost.
- Search: 4 requests, 16 results, cost/credits **unknown** because the provider response exposed no reliable usage. No search charge has been estimated.
- The separate legacy `estimated_cost` values ($0.006 for Rhea and $0.002 for Avery) are heuristic observability values, not provider billing evidence, and are excluded from the actual total above.

### Post-Avery safeguards

- All 19 mentions, both original drafts, the monitoring keyword and business fingerprint remained unchanged.
- The original manually edited task retained its exact baseline fingerprint and timestamp.
- One internal `brief.ready` integration event was recorded; 0 n8n deliveries and 0 canonical deliveries for IAM.ng.
- Dispatch mode remained `legacy`; no external communication occurred.
- Rhea's standalone cooldown was preserved until `2026-12-03 13:08:21.998484 UTC`.

## Controlled run 2 — standalone Rhea

Pending natural cooldown expiry and execution.

## Controlled run 3 — Nova

Pending successful completion and reconciliation of Rhea. Drafts only; no public replies.

## Failed checks and disposition

- The earlier 12:30 UTC Avery/Rhea production attempt failed because Rhea's bare-array response did not match the consumer schema. That failure was preserved in run history and is the reason for this fix; the successful 12:53 UTC retest is documented above.
- Intermediate preview typechecks caught stale `Output`/`NoObjectGeneratedError` references and run-history JSON typing while the shared contract was being installed. These were corrected before the retest; the latest build is OK.
- No automated test failures remain in the final 104-test suite.

## Files changed

- `AGENTS.md` — added the shared AI-validation and usage-provenance architecture rules.
- `docs/agent-output-contract.md` — added the documented output and usage contract.
- `docs/iamng-controlled-production-retest.md` — added this evidence report.
- `docs/phase-acceptance.md` — recorded the newly verified live Avery/Rhea evidence without closing other gates.
- `roadmap.md` — tracked the approved fix/retest and updated completed live-AI checks.
- `src/lib/structured-output.ts` — added shared JSON extraction and schema validation.
- `src/lib/provider-usage.ts` — added measured AI/search usage and cost-provenance types.
- `src/lib/execution.ts` — added safe usage propagation and `AI_OUTPUT_INVALID`.
- `src/lib/scout.server.ts` — fixed Rhea's contract, source validation, standalone orchestration and usage.
- `src/lib/briefs.server.ts` — moved Avery to the shared contract and recorded parent-run usage.
- `src/lib/social.server.ts` — moved Nova classification to the shared contract, standalone orchestration and usage.
- `src/lib/orchestrator.server.ts` — persisted usage through the scope-checked RPC.
- `src/lib/orchestrator.functions.ts` — returned typed run usage to the authorised UI.
- `src/routes/_authenticated/dashboard.conversations.tsx` — displayed measured usage and unknown costs.
- `src/lib/phase-rhea-output.test.js` — added parser, failure, persistence and usage tests for Rhea and Nova.
- `src/lib/phase0.test.js` — updated the AI mock to exercise the plain-text contract.
- `src/integrations/supabase/types.ts` — regenerated by the migration workflow.
- `drizzle/migrations/0018_agent_execution_provider_usage.sql` — additive usage column/RPC, applied to MAIN.
- `drizzle/migrations/meta/0018_snapshot.json` and `drizzle/migrations/meta/_journal.json` — generated migration metadata.

No hosted schedules, triggers, workflows, receivers, sender configuration or automation dispatch settings were changed.

## Final reconciliation and acceptance

Pending completion of all three approved runs.
