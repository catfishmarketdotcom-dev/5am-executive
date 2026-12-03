# Fuur.ai pre-pilot remediation — evidence report

**Date:** 3 December 2026 UTC. **Target:** MAIN PRODUCTION only. Dispatch mode `legacy` (re-verified after changes). P5.6 **NOT ACCEPTED**. No Fuur.ai org, users, invites or data created. No schedules, webhooks, senders or n8n changed. Test orgs not cleaned up.

## 1. Reconciliation of the 14 stuck runs

All 14 belong to two **"P4 Orchestration Org"** test organisations (`f314ca43…`, `d40f4cc0…`), "P4 Business A/B", created by the P4 integration suite (`src/lib/phase4.integration.test.js`) on 24 Nov 2026 at 15:24 and 16:03 UTC. The suite calls `p4_start_execution` directly and never runs an agent runtime, so no AI or Firecrawl call happened. `agent_integration_events` = 0 for every run, so nothing was queued to the outbox and no external action took place. The only side effects are delegation `agent_events` rows inside those test orgs.

| # | Execution | Agent | Business | Started (UTC) | Trigger | Parent / retry_of | Events | Classification |
|---|---|---|---|---|---|---|---|---|
| 1 | 5c9395bc | avery | A | 15:24:39.015 | user | — | 9 (5 children) | abandoned |
| 2 | f3aa3ba4 | avery | B | 15:24:39.155 | user (idempotency test) | — | 0 | abandoned |
| 3 | 1ec8aa91 | avery | B | 15:24:39.467 | user | — | 1 | abandoned |
| 4 | ec78000f | rhea | B | 15:24:39.506 | agent | parent 1ec8aa91 | 1 | abandoned |
| 5 | e56f6ec8 | nova | A | 15:24:39.688 | agent | parent 5c9395bc | 3 | abandoned |
| 6 | fa4a51f9 | nova | A | 15:24:39.923 | agent ("perm") | parent 5c9395bc | 1 | abandoned |
| 7 | 888fce81 | avery | B | 15:24:40.379 | retry | retry_of 5a2208cb | 0 | abandoned |
| 8 | b005a593 | avery | A | 16:03:16.795 | user | — | 9 (5 children) | abandoned |
| 9 | 3b4397bb | avery | B | 16:03:16.945 | user (idempotency test) | — | 0 | abandoned |
| 10 | cd7534e8 | avery | B | 16:03:17.229 | user | — | 1 | abandoned |
| 11 | 053677d8 | rhea | B | 16:03:17.272 | agent | parent cd7534e8 | 1 | abandoned |
| 12 | 0d3cbe51 | nova | A | 16:03:17.390 | agent | parent b005a593 | 3 | abandoned |
| 13 | 4499963a | nova | A | 16:03:17.510 | agent ("perm") | parent b005a593 | 1 | abandoned |
| 14 | 8d06d338 | avery | B | 16:03:18.008 | retry | retry_of 653ceb08 | 0 | abandoned |

The evidence shows that no runtime work ran, so these runs are **`abandoned`** (`error_code=TEST_FIXTURE_ABANDONED`), not `unknown`. Each row keeps its original fields, and a reconciliation note was added to `output_summary`. Nothing was deleted, retried or replayed. Execution total is unchanged at 26.

## 2. Database view

- **Original:** `CREATE VIEW automation_platform_workflow_directory AS SELECT id, name, trigger_event, enabled FROM automation_workflows WHERE owner_kind='platform'`, with `security_invoker=false` (ran with the creator's permissions, owned by `postgres`).
- **Underlying table:** `automation_workflows` only, platform-owned rows. No organisation or business data.
- **Access:** no grants to `anon`, `authenticated` or `service_role`, and no database function references it. There was no existing path around RLS.
- **Corrected:** `ALTER VIEW … SET (security_invoker = true)`. The definition is unchanged, and it now runs with the caller's permissions and RLS. Behaviour is identical because no role can read it.

## 3. Remediation (migration `drizzle/migrations/0017_p4_stale_execution_reconciliation.sql`)

- `agent_executions.status` adds `abandoned` and `unknown`.
- `p4_reconcile_stale_executions(org, business, minutes≥30)` checks scope (`p4_assert_scope`) and works on one business only. It marks `running` rows older than the window as `unknown` / `LEASE_EXPIRED`, appends a note, sends a `failure` event to the parent, and deletes nothing. Signed-in users and the service role can execute it; anon cannot.
- Trigger `p4_block_ambiguous_retry` rejects any new run whose `retry_of` points to an `unknown` run.
- `p4_finish_execution` already ignores non-running rows, so a late finish cannot overwrite an `unknown` record.
- App: `startExecution` reconciles the business before each new run. This is event-driven, with no new schedule. `retryAllowed()` and the new labels are in `src/lib/agent-registry.ts`.

**Rollback:** apply a new migration that drops the trigger and the function, then restores the previous status check after mapping `abandoned`/`unknown` rows back. Reverting the 14 rows would only take `status='running'` and clearing `completed_at`, and is not recommended. The view reverts with `security_invoker=false`. Remove the `reconcileStaleExecutions` call from `orchestrator.server.ts`.

## 4. Tests

- `src/lib/phase-pilot.test.js` and `phase4.test.js`: **14 passed, 0 failed**.
- Live production self-test, in one transaction that was rolled back: a 45-minute-old run became `unknown`, a 5-minute-old run stayed `running` (30-minute minimum enforced), a retry of the unknown run was blocked, and a late `success` finish left it `unknown`. Nothing was left behind.
- Linter: the SECURITY DEFINER view error is resolved (`security_invoker=true`).

## 5. Live agent tests: NOT PERFORMED (blocked)

The founder has no app account in production, so there is no founder-owned organisation or business to test against. Running the tests as a test user would not meet the "founder-owned" requirement, so I stopped. Avery, Rhea and Nova remain **NOT VERIFIED** live.

## 6. Firecrawl

A controlled live search (`/v2/search`, 1 result, read-only) returned HTTP 200 with `success=true` and 1 result. **PASS.** No agent output was stored.

## 7–9. Confirmations

- Dispatch mode: `legacy`.
- P5.6: NOT ACCEPTED.
- Other customers: only the 14 test-fixture rows in the P4 test orgs changed. Schema changes are additive. No other tenant data, workflows, schedules or senders were touched.

## Decision

**B. READY AFTER ADDITIONAL REMEDIATION.** Remaining step: the founder signs up in the app and creates a founder-owned organisation and business. Then the supervised Avery, Rhea and Nova tests can run (no replies published).
