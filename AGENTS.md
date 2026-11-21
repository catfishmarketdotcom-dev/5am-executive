# Architecture rules

- Keep execution outcomes in a client-safe discriminated union; server integrations return safe errors instead of provider details.
- Enforce agent settings before external work and again before persistence; reject unknown agent identities rather than assigning a fallback agent.
- Put onboarding checks on the dashboard parent route, separate from the integration-managed sign-in gate, so every dashboard child shares the check without blocking onboarding.
- Cron authorization lives in server-only helpers and accepts only private bearer credentials; managed schedules use the integration-owned cron authenticator.