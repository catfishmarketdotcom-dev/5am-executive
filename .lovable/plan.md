# P0 Launch Blockers — Build Plan

Five P0 items, sequenced so each milestone is shippable on its own. I'll pause after each milestone for review before starting the next.

## Milestone 1 — Data model + Auth (Blockers #1 and #3)

**Database (one migration)**
- `profiles` (user_id, full_name, avatar_url, timezone, wake_hour, onboarded_at)
- `businesses` (user_id, name, stage, sector, goals[], channels[], constraints, voice_notes)
- `briefs` (user_id, brief_date, top_opportunity, biggest_risk, todays_three jsonb, revenue_snapshot jsonb, status)
- `opportunities` (user_id, source_agent, title, summary, score, status, payload jsonb)
- `tasks` (user_id, brief_id, title, agent, priority, status, due_date)
- `agent_logs` (user_id, brief_id, agent, action, detail, created_at)
- `user_roles` + `app_role` enum + `has_role()` SECURITY DEFINER
- Triggers: `handle_new_user` → profile row; `updated_at` triggers
- RLS + GRANTs on every table (auth.uid() scoping)

**Auth**
- Enable email + Google via `supabase--configure_social_auth`
- `/auth` route (sign in / sign up, email + Google button via lovable broker)
- `/onboarding` 3-step wizard (business, goals, channels) → writes `businesses`, marks `profiles.onboarded_at`
- Move existing dashboard routes under `_authenticated/`
- Replace `mock-data.ts` reads in dashboard views with real Supabase queries (server fns + TanStack Query). Empty states until a brief exists.

## Milestone 2 — AI Brief Generation (Blocker #2)

- Server fn `generateBrief({ userId })` calling Lovable AI Gateway (`google/gemini-2.5-flash`)
- Orchestrated agent prompts: Scout, Research, Sales, Content, Finance, Operations each produce a JSON block; CEO (Avery) synthesizes into the final brief schema
- Persist to `briefs`, `opportunities`, `tasks`, `agent_logs`
- "Generate today's brief" button on dashboard (manual trigger for now)
- Streaming status UI while agents run

## Milestone 3 — Scheduling (Blocker #4)

- Server route `POST /api/public/cron/generate-briefs` (apikey-protected) that loops users whose local time == 5:00 AM and invokes the generator
- `pg_cron` job running every 15 min calling that endpoint via `pg_net`
- Per-user timezone honored from `profiles.timezone`
- Backfill / "regenerate" admin action

## Milestone 4 — Payments (Blocker #5)

- `payments--recommend_payment_provider` → enable Stripe (seamless)
- Products: Solo $49, Team $149, Enterprise $499 — 14-day trial
- `subscriptions` table mirrored from Stripe webhook
- `/pricing` page + `/dashboard/billing`
- Trial gating: free for 14 days, then read-only until subscribed

## Technical notes

- All server logic uses `createServerFn` (not edge functions). Files in `src/lib/*.functions.ts`, admin imports lazy inside handlers.
- Brief generator uses `requireSupabaseAuth` for manual trigger; cron path uses anon `apikey` + `supabaseAdmin` (lazy import).
- Briefs page: `useSuspenseQuery` with loader-prefetch; empty state with "Generate now" CTA.
- All new tables get RLS + GRANT in same migration.

## Out of scope (P1+)
Agent simulation polish, real external data sources for Scout, mobile polish pass, analytics, email/SMS delivery.

---

**Proposed start: Milestone 1.** Reply approve to begin, or tell me to reorder / trim.
