# AI Business Discovery — Staging Implementation Report

Status: **implemented and tested in isolation; NOT deployed; staging schema NOT yet applied to the staging project; Fuur.ai NOT crawled.**

## Files
- `src/lib/discovery/rules.ts` — URL safety (private/internal blocking), same-site restriction, robots.txt evaluation, page selection (max 15), instruction neutralisation, evidence validation, conflict flags, re-crawl planning, confidence scorecard.
- `src/lib/discovery/engine.server.ts` — crawl → neutralise → AI extraction (shared JSON normaliser + schema) → validation; measured usage.
- `src/lib/discovery/providers.server.ts` — Firecrawl map/scrape/robots (customer hosts reached only via Firecrawl), AI extractor (`google/gemini-3.8-flash`).
- `src/lib/discovery/discovery.functions.ts` — authenticated server actions; report "not enabled" where schema is absent.
- `src/components/discovery-panel.tsx`, `src/routes/_authenticated/dashboard.brain.tsx` — scorecard, discover, accept/edit/reject with replace confirmation.
- `docs/discovery/discovery-schema.sql`, `discovery-rollback.sql` — staging-only SQL, outside `drizzle/migrations`.
- Tests: `src/lib/discovery/discovery.test.js`, `discovery.integration.test.js`; raw results `staging-test-results.txt`.

## Database design (staging only)
- `org_business_discovery_runs`, `org_business_brain_findings`, `org_business_finding_reviews` (append-only audit).
- Read: active organisation members. Write: only via `p7_start_discovery` / `p7_finish_discovery` / `p7_review_finding`, requiring owner/admin/manager and a business inside that organisation.
- Client-confirmation marker on businesses **not added**: the review audit (actor, time, previous and final value) is the confirmation record.
- Accepting into a non-empty Brain field requires explicit replace confirmation; findings and reviews cannot be deleted; re-crawls supersede only undecided proposals.
- Revenue, employees, stage, goals and challenges are never proposed from a website.

## Tests: 21 passed, 0 failed, 75 assertions (2 files)
Unit: private/internal blocking, robots, domain restriction, injection neutralisation, evidence validation, conflicts, unsupported facts, repeated crawl, scorecard, successful crawl, robots-blocked, failed crawl, malformed AI output.
Loopback PostgreSQL (127.0.0.1:55456, disposable database): owner/admin/member/viewer/outsider boundaries, no direct writes, cross-org and cross-business isolation, no silent replacement + approver/time recorded, one-time decisions, rejected findings + append-only history, re-crawl preservation, Nova keyword scoping, failed runs, concurrent-run refusal, rollback keeps approved values and re-applies cleanly.

Not verified: hosted staging (schema not applied there), real Firecrawl crawl, real AI extraction, browser review flow against real data. Loopback fixtures do not reproduce every production trigger.

## Security
Website text is wrapped as untrusted page data and instruction-like text removed and counted. Customer hosts are fetched only by Firecrawl. Private, IP-literal, internal and credentialed URLs rejected. No external communications; dispatch untouched (`legacy`).

## Proposed production plan (needs separate approval)
1. Apply `discovery-schema.sql` to the separate staging project; run a staging crawl of a synthetic/own site; verify UI end-to-end.
2. On approval, apply the same SQL to production as a migration; publish.
3. On separate approval, run one Fuur.ai crawl; owner reviews findings.
Rollback: `discovery-rollback.sql` (removes discovery objects only).

## Acceptance
Staging implementation: CONDITIONAL — isolated tests pass; hosted staging verification outstanding. P5.6 NOT ACCEPTED. Fuur.ai not crawled.
