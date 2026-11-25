# P5.6 — Native Automation Remediation: Implementation Plan

Status: plan only. No migrations applied yet.

## 1. Verified current state (checked today, not assumed)

Unchanged since the P5.5 audit (latest commit f42f584 = P5).

| Item | Live finding |
|---|---|
| `agent_integration_events` (P4) | 2 rows, both `pending`; no consumer; no inbound FKs; written only by `p4_enqueue_integration` |
| `n8n_events` (P5) | 5 rows (4 routed, 1 unrouted); unique `idempotency_key`; referenced by `n8n_workflow_executions.event_id` |
| `n8n_workflow_executions` | 4 rows: 2 `queued`, 2 `failed`; FKs to `n8n_events` and `n8n_workflows`; lease via `FOR UPDATE SKIP LOCKED` |
| `n8n_workflows` | 1 row, disabled, **global** (no organisation column) |
| `n8n_service_credentials` | 3 (2 active, 1 revoked) — kept as-is |
| Triggers | `zz_p5_event` on org_briefs, org_tasks, org_opportunities, org_mentions, agent_executions |
| RPCs | `p5_emit`, `p5_capture_event`, `p5_claim_deliveries`, `p5_finish_delivery`, `p5_authorize_service`, `p4_enqueue_integration`, `p4_purge_executions` |
| Routes | `/api/public/jobs/n8n-dispatch`; `/api/v1/{tasks, tasks/*, opportunities, prospects, workflow-results, agent-executions}` |
| Schedules | `p5-n8n-dispatch` every 5 min (managed); briefs every 15 min; old public-key job inactive |
| UI | `dashboard.automation.tsx` (Super Admin) |

## 2. Migration dependency order (all additive, nothing dropped)

```text
0014 canonical stream    automation_events, automation_deliveries, automation_delivery_attempts
        |                + backfill from agent_integration_events and n8n_events/executions (same IDs)
0015 workflow registry   automation_workflows (owner_kind platform|organisation, org, optional business,
        |                trigger, conditions, actions, version) + automation_workflow_versions history
        |                + migrate the 1 global n8n workflow as PLATFORM-owned
0016 cut-over            repoint p4_enqueue_integration + zz_p5_event triggers to canonical emit;
        |                new claim/finish RPCs (same SKIP LOCKED lease, backoff, 8-try dead);
        |                freeze legacy tables (revoke writes, comment DEPRECATED), compatibility views
0017 idempotency         inbound_idempotency_keys (unique org+credential+action+key, fingerprint,
        |                status, resource ref, stored response); claim/complete RPCs
0018 dead letter+alerts  replay/dismiss RPCs with row locks + audit; automation_alerts
0019 retention           automation_retention_policy + purge RPC (extends, not duplicates,
                         p4_purge_executions) + cleanup log
```

Cut-over is one transaction: triggers switch and backfill happen together, so pending events are copied
once and legacy queued rows are marked `migrated` — the old dispatcher cannot send them again.

## 3. Application changes

- **Dispatcher**: same route and schedule, reads canonical deliveries; provider adapters `native` (runs
  conditions/actions through existing task/opportunity/delegation RPCs) and `n8n` (optional).
- **Signing**: HMAC-SHA256 over `event_id.timestamp.body`, headers with key id; signing keys held as
  server secrets (current + previous for rotation), never stored in the database or sent to the browser.
  Receiver doc with 5-minute tolerance and event-ID replay check; verifier helper with tests.
- **Inbound**: `Idempotency-Key` required on all writing `/api/v1` routes; identical retry returns the
  stored response, changed payload returns 409, concurrent requests serialised by the unique row.
- **Admin UI**: dead-letter list with filters (org, business, provider, workflow, event type, date),
  event + attempt history, replay, dismiss with reason, in-app alerts; organisation workflow screen for
  owners/admins.

## 4. Secure customer credentials (Section 10)

No per-tenant vault is confirmed on Lovable Cloud. Customer-owned email/SMS/WhatsApp/CRM connections
stay **disabled**; only non-sensitive metadata and a documented requirement for an external KMS.

## 5. Tests and reporting

Unit tests (signing, fingerprints, condition/action registries) and live database tests for every
Section 13 group, run with two organisations. Reconciliation query: counts and IDs legacy vs canonical
must match. Report in `docs/phase5.6-report.md`; status stays CONDITIONAL until real n8n delivery is shown.

## 6. Decisions needing confirmation

- The 2 `failed` P5 deliveries are backfilled as `dead` (replayable), not retried automatically.
- Default retention: delivered events/attempts 90 days, idempotency keys 30 days, executions keep 180.
