# Fuur.ai production pilot — preflight audit (read-only)

**Date:** 3 December 2026 UTC. **Target:** MAIN PRODUCTION project only (backend `zllqqspntmqamzmsxzke`). Staging not touched.
**Scope:** read-only. No data, settings, schedules, migrations, secrets, senders or code deployed. Dispatch mode verified `legacy` (updated 2026-11-25, reason "P5.6 initial"). P5.6 remains **NOT ACCEPTED**.

## 1. Production security

| Check | Result | Evidence |
|---|---|---|
| RLS on org/business tables | PASS | `pg_class.relrowsecurity=true` on all 58 public tables. `org_businesses`, `org_briefs`, `org_opportunities`, `org_tasks`, `org_mentions`, `org_business_knowledge`, `org_monitor_keywords`, `org_agent_settings` all gate on `p2_role(organization_id)`. 3 tables have RLS with no policy (`automation_idempotency_keys`, `n8n_api_rate`, `organization_legacy_mapping`) = deny-all, intended. |
| Cross-organisation denial | PASS (repo evidence) | `p2_role()` returns a role only for `auth.uid()` with active membership in an active organisation. P2 live isolation tests (`src/lib/phase2.integration.test.js`, `docs/phase2-report.md`) passed. Not re-run today (would write data). |
| Cross-business denial | PASS (repo evidence) | `p3_business_guard` trigger rejects business from another org / archived; `p2_record_scope` blocks brief/business mismatch and ownership change; exact business filters (P3 report, `phase3.integration.test.js`). |
| Server functions enforce membership/capability | PASS | Every write RPC calls `p2_assert_owner` (active owner/admin/manager, active org, non-archived business, `FOR SHARE` locks) or `p4_assert_scope`; admin ops call `p2_require_admin`. Server functions use `requireSupabaseAuth`. |
| ID manipulation | PASS | RPCs taking `p_user` reject `auth.uid() <> p_user` unless service role; business ownership always re-derived from `org_businesses`. Insert policies require `user_id = auth.uid()`. |
| Linter | RISK (non-blocking) | 24 SECURITY DEFINER functions callable by signed-in users — each checks caller internally (e.g. `p4_purge_executions` requires service role). 1 ERROR: SECURITY DEFINER view `automation_platform_workflow_directory` — review before pilot. |

## 2. Agent readiness

| Check | Result | Evidence |
|---|---|---|
| Avery real production brief | NOT VERIFIED | Only test-generated briefs exist (`brief_date` 2396/2448/2484 fixtures). Generating one writes data → outside read-only scope. |
| Rhea discovery test | NOT VERIFIED | Only P4 test executions (24 Nov). Requires controlled run. |
| Nova social test | NOT VERIFIED | Only P4 test executions; 2 failed. Requires controlled run. |
| FIRECRAWL_API_KEY configured | PASS (configured) / NOT VERIFIED (functional) | Connector-managed secret present. No live call made. |
| Results tied to business | PASS (design) / NOT VERIFIED (live) | `business_id` NOT NULL + guards; not exercised live today. |
| Unimplemented agents | PASS | Iris, Marcus, Juno, Elena, Theo are `runtime_type=unavailable`; never simulated. |

## 3. Invitation security (`p2_invite`, `p2_accept_invite`, `p2_revoke_invite`)

| Check | Result | Evidence |
|---|---|---|
| Single use | PASS | Row locked `FOR UPDATE`; must be `pending`; set `accepted` on use. |
| Expiry | PASS | 7 days; `expires_at <= now()` rejected. |
| Org binding | PASS | Token is 72 chars, stored as SHA-256 hash, bound to `organization_id`; org must be active. |
| Email binding | PASS | Accepting user's email must match and be confirmed. |
| Role / escalation | PASS | Roles limited to admin/manager/member/viewer; only owners may invite admins; acceptance re-checks the inviter is still owner/admin. Owner cannot be invited. Last-owner protection in `p2_change_membership`. |
| History | 6 accepted, 4 revoked, 0 pending. |

**Recommended sponsor role: `viewer`** (read-only). Use `member` only if the sponsor must review/mark opportunities and mentions. Founder keeps `owner`.

## 4. Operational readiness

| Check | Result | Evidence |
|---|---|---|
| Morning schedule | PASS (config) / NOT VERIFIED (hosted run) | `generate-morning-briefs-private` active, every 15 min → `/api/public/hooks/generate-briefs`. Legacy anon job inactive. Endpoint accepts only `CRON_SECRET` bearer (constant-time) or managed cron credential; rejects non-empty body. |
| Business Brain fields | PASS | name, sector, stage, goals, channels, constraints, voice_notes, country, location, operating_model, revenue/employee range, challenges, products_services, target_customers, competitors, marketing_strategy, operating_procedures. Minimum useful: name, sector, goals, products_services, target_customers, competitors, plus monitor keywords for Nova. |
| Manual runs independent of schedule | PASS (design) / NOT VERIFIED (live) | Generate brief, Run Scout, Run Nova are user-triggered server functions via `p4_start_execution`. |
| Failure visibility | FAIL | 14 executions stuck in `running` since 24 Nov (Avery 8, Nova 4, Rhea 2) — no stale-execution reaper; scheduler logs failures only as counts. |
| Test data in production | RISK | 23 organisations / 50 businesses, mostly integration-test fixtures; far-future fixture brief dates. |

## 5. Rollback / suspension (no other tenant affected)

1. Suspend access: `p2_change_membership(org, user, role, 'suspended')` for the sponsor (owner-only for admins). Or set org `status` to non-active → `p2_role` returns NULL for everyone in that org, all RLS and RPCs deny.
2. Revoke invitations: `p2_revoke_invite(org, id)` for any pending invite.
3. Pause agents: `org_agent_settings` `enabled=false` org-wide (pause wins).
4. Preserve data: archive businesses (`archived_at`) → read-only via `p3_business_guard`; never delete. Scheduler skips archived businesses and inactive orgs.
All steps are scoped by `organization_id`; audit rows written to `organization_audit`.

## 6. Decision matrix summary

| Area | Result |
|---|---|
| RLS / tenancy / ID manipulation | PASS |
| SECURITY DEFINER view | RISK — review |
| Avery / Rhea / Nova live runs | NOT VERIFIED |
| Firecrawl functional | NOT VERIFIED |
| Invitations | PASS |
| Schedule config & auth | PASS; hosted run NOT VERIFIED |
| Failure visibility (stuck runs) | FAIL |
| Rollback procedure | PASS (documented, not exercised) |

## Required remediation (needs approval; none applied)
1. Approve one controlled, founder-supervised Avery + Rhea + Nova run in a founder-owned production organisation (no replies published) to verify live AI, Firecrawl and business association.
2. Add a stale-execution reaper/visibility (mark `running` > lease as failed/unknown) — code + migration.
3. Review/convert `automation_platform_workflow_directory` to security invoker.
4. Optional: tidy test fixture organisations so the pilot tenant is clearly separated.

## Recommendation
**B. READY AFTER SPECIFIED REMEDIATION.** Awaiting explicit approval before any tenant provisioning or remediation.
