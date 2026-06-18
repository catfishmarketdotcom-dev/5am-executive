import { createFileRoute } from "@tanstack/react-router";

/**
 * Cron endpoint: invoked every 15 min by pg_cron.
 * For each user whose local time is currently in the wake-up hour,
 * generate today's brief (idempotent — re-runs upsert by date).
 *
 * Authenticated via Supabase publishable `apikey` header (pg_cron sends this).
 */
export const Route = createFileRoute("/api/public/hooks/generate-briefs")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apiKey =
          request.headers.get("apikey") ??
          request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
        if (apiKey !== process.env.SUPABASE_PUBLISHABLE_KEY) {
          return new Response("Unauthorized", { status: 401 });
        }

        const { supabaseAdmin } = await import(
          "@/integrations/supabase/client.server"
        );
        const { generateBriefForUser } = await import("@/lib/briefs.server");

        const { data: profiles, error } = await supabaseAdmin
          .from("profiles")
          .select("id, timezone, wake_hour")
          .not("onboarded_at", "is", null);

        if (error) {
          console.error("generate-briefs: profile fetch failed", error);
          return Response.json({ ok: false, error: error.message }, { status: 500 });
        }

        const now = new Date();
        const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();

        let triggered = 0;
        let failed = 0;
        const failures: Array<{ userId: string; error: string }> = [];

        for (const p of profiles ?? []) {
          const localHour = currentLocalHour(p.timezone ?? "UTC", now);
          if (localHour === null) continue;
          // Run window: wake_hour:00 → wake_hour:15
          if (localHour !== (p.wake_hour ?? 5)) continue;

          // Idempotency: skip if brief already exists for today
          const todayLocal = currentLocalDate(p.timezone ?? "UTC", now);
          const { data: existing } = await supabaseAdmin
            .from("briefs")
            .select("id")
            .eq("user_id", p.id)
            .eq("brief_date", todayLocal)
            .maybeSingle();
          if (existing) continue;

          try {
            await generateBriefForUser(supabaseAdmin, p.id);
            triggered++;
          } catch (e) {
            failed++;
            const msg = e instanceof Error ? e.message : String(e);
            failures.push({ userId: p.id, error: msg });
            console.error(`generate-briefs: failed for ${p.id}`, e);
          }
        }

        return Response.json({
          ok: true,
          checked: profiles?.length ?? 0,
          triggered,
          failed,
          failures,
          utcMinutes,
        });
      },
    },
  },
});

function currentLocalHour(timezone: string, now: Date): number | null {
  try {
    const fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      hour: "2-digit",
      hour12: false,
    });
    const parts = fmt.formatToParts(now);
    const hour = parts.find((p) => p.type === "hour")?.value;
    return hour ? parseInt(hour, 10) : null;
  } catch {
    return null;
  }
}

function currentLocalDate(timezone: string, now: Date): string {
  try {
    const fmt = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    return fmt.format(now); // YYYY-MM-DD
  } catch {
    return now.toISOString().slice(0, 10);
  }
}
