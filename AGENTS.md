# Architecture rules

- Keep execution outcomes in a client-safe discriminated union; server integrations return safe errors instead of provider details.
- Enforce agent settings before external work and again before persistence; reject unknown agent identities rather than assigning a fallback agent.
- Put onboarding checks on the dashboard parent route, separate from the integration-managed sign-in gate, so every dashboard child shares the check without blocking onboarding.
- Cron authorization lives in server-only helpers and accepts only private bearer credentials; managed schedules use the integration-owned cron authenticator.
- Keep managed schedule specifications credential-free and recreate them through structured tools, not HTTP scheduling SQL, because the integration owns credential rotation.
- Capture one timezone business date per brief run and use atomic database leases plus transactional persistence, because uniqueness alone does not prevent duplicate provider work or partial saves.
- Use one business-scoped execution reservation service for every independent agent runtime, because start-based atomic cooldowns must agree across standalone and brief-triggered paths.
- Keep canonical source identities and discovery history in the database; refresh only unreviewed, unedited findings, because regeneration must preserve user decisions.
- Validate task states in shared client-safe helpers and database constraints; preserve manually modified generated tasks, because autonomous regeneration must not reset user work.
- Preserve Retry-After explicitly in shared response middleware, because the current RPC serializer does not merge handler-set headers into its response.
- Organisation tenancy is the target ownership model: users access multiple businesses through active organisation memberships, because creator identity must not determine shared-data access; implement only after the P2 migration plan is reviewed.