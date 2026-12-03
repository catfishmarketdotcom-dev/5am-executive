# AI Business Discovery & Brain Initialisation — Implementation Assessment

Status: ASSESSMENT ONLY. No code, migrations, crawls or Business Brain writes performed. Awaiting approval.

## Reusable components
- Firecrawl connection already used by Rhea/Nova (`src/lib/scout.server.ts`, `social.server.ts`) — supports map/scrape/crawl with page metadata.
- Business Brain schema (`src/lib/business-brain.ts`, org business columns, migration 0010) — 17 fields: sector, stage, country, location, operating_model, revenue_range, employee_range, goals, channels, challenges, constraints, products_services, target_customers, competitors, marketing_strategy, voice_notes, operating_procedures.
- `org_business_knowledge` — store crawled pages as knowledge sources (title, url, content).
- Shared plain-JSON normaliser + schema validation (`structured-output.ts`) and AI gateway helper.
- Native orchestrator run history + provider usage tracking (migration 0018) — discovery becomes a recorded run with measured AI tokens/credits.
- Org membership/capability/business validation on every server request; RLS on `org_*` tables.

## Required changes
1. Server function `discoverBusinessWebsite` (owner/admin only): map site, select up to ~15 relevant pages (home, about, products, pricing, FAQ, case studies, blog, docs), scrape markdown. Respects robots.txt via Firecrawl, same-domain only, no login/paywall pages.
2. AI extraction to per-fact findings mapped onto existing Brain fields, each with source URL, page title, evidence quote, crawl/extraction timestamps, confidence, and status (verified/inferred/unknown). Evidence quotes are checked to exist in the scraped text; unsupported facts are dropped. Conflicts flagged.
3. Review UI in Business settings: accept / edit / reject per finding, add missing info, "Confirm Business Brain". Only confirmed values written to canonical Brain; existing non-empty fields are never overwritten without explicit acceptance of a shown diff.
4. Re-crawl produces a new proposal batch; earlier approved facts stay; changes shown as proposals.
5. Agent integration: Avery/Rhea already read the Brain; Nova gets suggested monitoring keywords as findings the owner must accept.

## Schema implications (needs migration approval)
- New `org_business_discovery_runs` (business-scoped: url, status, pages, timestamps, usage).
- New `org_business_brain_findings` (business-scoped: run id, brain field, proposed value, evidence, source url/title, timestamps, confidence, status proposed/accepted/edited/rejected/superseded, conflict flag, reviewer).
- Optional `brain_field_provenance` jsonb on businesses to mark fields client-confirmed. No parallel profile model.
- RLS by org membership + exact business filter; GRANTs; write only via server functions.

## Cost (estimate, per site)
- Firecrawl: 1 map + ~10–15 scrapes ≈ 11–16 Firecrawl credits (per-request cost currently unknown in our records; will record request counts).
- AI: 1 extraction call over ~30–60k input tokens ≈ 0.15–0.35 credits based on observed Avery/Rhea rates. Recorded as measured usage.

## Security
- Scraped content treated as untrusted (prompt-injection: never instructions; stored as reference only).
- SSRF guard: only http(s) public hostnames; reject IPs/localhost/private ranges.
- No external communications; no dispatch/automation changes; production dispatch stays `legacy`.
- Cross-tenant isolation enforced by business-scoped RLS and server checks.

## Fuur.ai first run (after approval)
Business `fd3896f8-b78b-4edb-8102-6152c24f1143`, `https://www.fuur.ai`: produce draft findings only; canonical Brain untouched until owner confirmation.

## Approvals needed
1. Code implementation (preview). 2. Migration for the two tables. 3. One live Fuur.ai crawl (~16 Firecrawl requests + 1 AI call).
