# Phase 0 — Security and data integrity

- [x] Private cron authentication and managed schedule replacement
- [x] Parent dashboard onboarding guard
- [x] Canonical Nova / Iris identity
- [x] Structured Scout / Social errors and visible feedback
- [x] Server-enforced agent pauses and filtered autonomous assignments
- [x] Security tests, changed-file report, and preview verification
- [x] Repository phase acceptance register and closing-report standard for P0–P7
- [ ] Hosted scheduled delivery verification — blocked until the user publishes the hardened app

# P1 — Reliability and data integrity

- [x] Review uploaded requirements against current source, existing uniqueness, and managed schedule
- [x] Version-controlled managed schedule specification and recreation/removal documentation
- [x] Consistent timezone business dates and atomic daily-brief execution/persistence
- [x] Reusable business-scoped Scout/Social cooldowns, HTTP 429, and UI countdown
- [x] Execution attempt logging, configurable agent durations, and permission-checked administrative override
- [x] Stable opportunity deduplication, ownership, and reviewed-finding preservation
- [x] Five validated task statuses and consistent UI transitions
- [x] Migrations, rollback guidance, concurrency/timezone tests, signed-in checks, and P1 acceptance report
- [ ] Successful live Scout classification and Morning Brief generation — live AI attempts did not produce saved results; provider/schema follow-up required
- [ ] Fresh-database recreation, elapsed-time expiry, and permitted admin override verification — requires isolated fresh environment and authorised administrator session

P1 acceptance is CONDITIONAL; see docs/phase1-report.md. Organisation tenancy remains outside P1; cooldown ownership uses the existing business.

# P2 — Organisation-based multi-tenancy

- [x] Inspect live schema, ownership policies, migrations, queries, server functions and dashboard mutations
- [x] Record baseline counts and prepare a non-destructive migration plan
- [ ] Review and approve the migration plan — awaiting user review
- [ ] Add organisations, memberships, invitation controls and organisation ownership; backfill and verify preservation
- [ ] Replace user-scoped access with role-checked organisation access, including autonomous execution
- [ ] Add validated organisation/business context, switching and organisation/member management
- [ ] Run multi-user, two-organisation isolation and role tests plus signed-in end-to-end checks
- [ ] Close P2 with changed files, applied migrations, test failures, unresolved risks and explicit acceptance results

P2 is NOT ASSESSED. Planning only; no schema, ownership or application changes have been applied. See docs/phase2-migration-plan.md.