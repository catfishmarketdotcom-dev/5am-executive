import { generateText, Output } from "ai";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";
import { runScout } from "@/lib/scout.server";

const BriefSchema = z.object({
  summary: z.string().describe("2-3 sentence executive summary of the day"),
  top_opportunity: z.string().describe("The single most important opportunity to act on today"),
  biggest_risk: z.string().describe("The single biggest risk to flag today"),
  todays_three: z
    .array(z.object({ title: z.string(), detail: z.string() }))
    .min(3)
    .max(3),
  revenue_snapshot: z.object({
    forecast: z.string(),
    confidence: z.string(),
    note: z.string(),
  }),
  opportunities: z
    .array(
      z.object({
        title: z.string(),
        summary: z.string(),
        source_agent: z.enum([
          "Scout",
          "Sales",
          "Research",
          "Content",
          "Finance",
          "Operations",
        ]),
        score: z.number().min(0).max(100),
      }),
    )
    .min(3)
    .max(6),
  tasks: z
    .array(
      z.object({
        title: z.string(),
        detail: z.string(),
        agent: z.enum([
          "Scout",
          "Sales",
          "Research",
          "Content",
          "Finance",
          "Operations",
          "CEO",
        ]),
        priority: z.number().int().min(1).max(5),
      }),
    )
    .min(3)
    .max(6),
});

const SYSTEM_PROMPT = `You are Avery, the AI Chief of Staff for a solo founder. Each morning at 5 AM you synthesize overnight work from a virtual executive team:
- Scout: scans markets and inbound for new opportunities
- Sales: pipeline, deals, outreach
- Research: customer + competitive intel
- Content: marketing, brand, narrative
- Finance: cashflow, forecast, runway
- Operations: execution, hiring, vendors

Produce a crisp, decision-ready morning brief. Tone: confident, calm, executive. No fluff, no hedging. Speak to the founder directly. Make plausible specifics (numbers, company names, dollar amounts) anchored to their stated business — this is a demo brief if no real data exists yet.`;

export async function generateBriefForUser(
  supabase: SupabaseClient,
  userId: string,
): Promise<{ briefId: string }> {
  const apiKey = process.env.LOVABLE_API_KEY;
  if (!apiKey) throw new Error("LOVABLE_API_KEY is not configured");

  const [{ data: business }, { data: profile }, { data: agentSettings }] = await Promise.all([
    supabase.from("businesses").select("*").eq("user_id", userId).maybeSingle(),
    supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
    supabase.from("agent_settings").select("agent, enabled, custom_prompt").eq("user_id", userId),
  ]);

  const businessContext = business
    ? `Business: ${business.name}
Stage: ${business.stage ?? "unspecified"}
Sector: ${business.sector ?? "unspecified"}
Goals: ${(business.goals ?? []).join(", ") || "unspecified"}
Channels: ${(business.channels ?? []).join(", ") || "unspecified"}
Constraints: ${business.constraints ?? "none stated"}
Voice notes: ${business.voice_notes ?? "none"}`
    : "Business profile not yet completed — generate a generic but realistic demo brief.";

  const enabledIds = new Set(
    (agentSettings ?? []).filter((s) => s.enabled === false).map((s) => s.agent),
  );
  const pausedNote = enabledIds.size
    ? `\n\nPaused agents (omit their contributions): ${Array.from(enabledIds).join(", ")}`
    : "";
  const customPrompts = (agentSettings ?? [])
    .filter((s) => s.enabled !== false && s.custom_prompt)
    .map((s) => `- ${s.agent}: ${s.custom_prompt}`)
    .join("\n");
  const customNote = customPrompts ? `\n\nFounder-tuned agent instructions:\n${customPrompts}` : "";

  // Rhea sweeps the live web first so Avery synthesizes real signals, not vibes.
  const scoutResult = enabledIds.has("scout")
    ? { opportunities: [] as Awaited<ReturnType<typeof runScout>>["opportunities"] }
    : await runScout(business).catch((err) => {
        console.error("[briefs] scout failed", err);
        return { opportunities: [] as Awaited<ReturnType<typeof runScout>>["opportunities"] };
      });
  const scoutNote = scoutResult.opportunities.length
    ? `\n\nLive intel from Rhea (Scout) — pulled from the open web in the last 7 days. Weave the strongest ones into the brief and include them in the opportunities list with source_agent="Scout":\n${scoutResult.opportunities
        .map(
          (o, i) =>
            `${i + 1}. [${o.category}] ${o.title} (score ${o.score}) — ${o.summary}\n   src: ${o.source_url}`,
        )
        .join("\n")}`
    : "";

  // Iris (Social CEO) — recent unhandled mentions from the open web
  const { data: recentMentions } = await supabase
    .from("mentions")
    .select("platform,author,matched_keyword,sentiment,intent,urgency,score,summary,snippet,external_url")
    .eq("user_id", userId)
    .eq("status", "new")
    .order("score", { ascending: false })
    .limit(8);
  const socialNote =
    recentMentions && recentMentions.length
      ? `\n\nLive social signals from Iris (Social CEO) — new mentions still in the inbox. Fold the highest-signal ones into today's brief and flag anything urgent:\n${recentMentions
          .map(
            (m, i) =>
              `${i + 1}. [${m.platform}] ${m.matched_keyword ?? ""} — ${m.sentiment}/${m.intent} score ${m.score} :: ${m.summary ?? m.snippet}`,
          )
          .join("\n")}`
      : "";

  const gateway = createLovableAiGatewayProvider(apiKey);

  const { output } = await generateText({
    model: gateway("google/gemini-2.5-flash"),
    system: SYSTEM_PROMPT,
    prompt: `Today is ${new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}.

Founder: ${profile?.full_name ?? "the founder"}

${businessContext}${pausedNote}${customNote}${scoutNote}${socialNote}


Generate today's morning brief.`,
    output: Output.object({ schema: BriefSchema }),
  });

  const today = new Date().toISOString().slice(0, 10);

  const briefPayload = {
    user_id: userId,
    brief_date: today,
    status: "ready",
    summary: output.summary,
    top_opportunity: output.top_opportunity,
    biggest_risk: output.biggest_risk,
    todays_three: output.todays_three,
    revenue_snapshot: output.revenue_snapshot,
  };

  const { data: existing } = await supabase
    .from("briefs")
    .select("id")
    .eq("user_id", userId)
    .eq("brief_date", today)
    .maybeSingle();

  const { data: brief, error: briefError } = existing
    ? await supabase
        .from("briefs")
        .update(briefPayload)
        .eq("id", existing.id)
        .select()
        .single()
    : await supabase.from("briefs").insert(briefPayload).select().single();

  if (briefError) throw briefError;

  await supabase.from("opportunities").delete().eq("brief_id", brief.id);
  await supabase.from("tasks").delete().eq("brief_id", brief.id);

  if (output.opportunities.length) {
    await supabase.from("opportunities").insert(
      output.opportunities.map((o) => ({
        user_id: userId,
        brief_id: brief.id,
        title: o.title,
        summary: o.summary,
        source_agent: o.source_agent,
        score: o.score,
        status: "new",
      })),
    );
  }

  if (output.tasks.length) {
    await supabase.from("tasks").insert(
      output.tasks.map((t) => ({
        user_id: userId,
        brief_id: brief.id,
        title: t.title,
        detail: t.detail,
        agent: t.agent,
        priority: t.priority,
        status: "pending",
      })),
    );
  }

  await supabase.from("agent_logs").insert({
    user_id: userId,
    brief_id: brief.id,
    agent: "Avery",
    action: "generated_brief",
    detail: `Synthesized brief with ${output.opportunities.length} opportunities and ${output.tasks.length} tasks.`,
  });

  return { briefId: brief.id };
}
