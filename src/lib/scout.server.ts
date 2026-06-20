import Firecrawl from "@mendable/firecrawl-js";
import { generateText, Output } from "ai";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";

export type ScoutFinding = {
  title: string;
  url: string;
  snippet: string;
};

export type ScoutOpportunity = {
  title: string;
  summary: string;
  source_url: string;
  score: number;
  category: "partnership" | "tender" | "market_signal" | "competitor" | "press";
};

const OpportunitySchema = z.object({
  opportunities: z
    .array(
      z.object({
        title: z.string(),
        summary: z.string(),
        source_url: z.string(),
        score: z.number().min(0).max(100),
        category: z.enum([
          "partnership",
          "tender",
          "market_signal",
          "competitor",
          "press",
        ]),
      }),
    )
    .max(8),
});

function buildQueries(business: {
  sector?: string | null;
  goals?: string[] | null;
  channels?: string[] | null;
}): string[] {
  const sector = business.sector?.trim() || "small business";
  const goals = (business.goals ?? []).slice(0, 2);
  const queries = [
    `${sector} new partnerships announcement`,
    `${sector} request for proposal OR tender 2026`,
    `${sector} funding round OR acquisition`,
  ];
  for (const g of goals) {
    queries.push(`${sector} ${g}`);
  }
  return queries.slice(0, 4);
}

export async function runScout(
  business: {
    name?: string | null;
    sector?: string | null;
    goals?: string[] | null;
    channels?: string[] | null;
    constraints?: string | null;
  } | null,
): Promise<{ findings: ScoutFinding[]; opportunities: ScoutOpportunity[] }> {
  const firecrawlKey = process.env.FIRECRAWL_API_KEY;
  const aiKey = process.env.LOVABLE_API_KEY;
  if (!firecrawlKey || !aiKey || !business?.sector) {
    return { findings: [], opportunities: [] };
  }

  const firecrawl = new Firecrawl({ apiKey: firecrawlKey });
  const queries = buildQueries(business);

  const findings: ScoutFinding[] = [];
  for (const q of queries) {
    try {
      const res = await firecrawl.search(q, {
        limit: 4,
        tbs: "qdr:w",
      });
      const web =
        (res as { web?: Array<{ url?: string; title?: string; description?: string }> })
          .web ??
        ((res as { data?: Array<{ url?: string; title?: string; description?: string }> })
          .data ??
          []);
      for (const r of web) {
        if (!r.url || !r.title) continue;
        findings.push({
          title: r.title,
          url: r.url,
          snippet: r.description ?? "",
        });
      }
    } catch (err) {
      console.error("[scout] search failed", q, err);
    }
  }

  // Deduplicate by URL
  const seen = new Set<string>();
  const unique = findings.filter((f) => {
    if (seen.has(f.url)) return false;
    seen.add(f.url);
    return true;
  });

  if (unique.length === 0) {
    return { findings: [], opportunities: [] };
  }

  // Use AI to qualify findings into scored opportunities tied to the business
  const gateway = createLovableAiGatewayProvider(aiKey);
  const businessContext = `Business: ${business.name ?? "the company"}
Sector: ${business.sector}
Goals: ${(business.goals ?? []).join(", ") || "growth"}
Channels: ${(business.channels ?? []).join(", ") || "n/a"}
Constraints: ${business.constraints ?? "none"}`;

  const findingsText = unique
    .slice(0, 16)
    .map((f, i) => `[${i + 1}] ${f.title}\n${f.url}\n${f.snippet}`)
    .join("\n\n");

  try {
    const { output } = await generateText({
      model: gateway("google/gemini-2.5-flash"),
      system:
        "You are Rhea, an Opportunity Scout. You scan real-world signals and qualify which are genuinely actionable for a specific founder. Be ruthless — discard noise. Score 0-100 by relevance × actionability × urgency.",
      prompt: `${businessContext}

Below are real signals pulled from the open web in the last 7 days. Pick the 3-6 most actionable for this founder. Each opportunity must reference the source URL it came from. Rewrite the title/summary to make the founder's next move obvious.

${findingsText}`,
      output: Output.object({ schema: OpportunitySchema }),
    });
    return { findings: unique, opportunities: output.opportunities };
  } catch (err) {
    console.error("[scout] AI qualification failed", err);
    return { findings: unique, opportunities: [] };
  }
}

export async function runScoutForUser(
  supabase: SupabaseClient,
  userId: string,
): Promise<{ inserted: number }> {
  const { data: business } = await supabase
    .from("businesses")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  const { opportunities } = await runScout(business);
  if (opportunities.length === 0) return { inserted: 0 };

  const rows = opportunities.map((o) => ({
    user_id: userId,
    title: o.title,
    summary: `${o.summary}\n\nSource: ${o.source_url}`,
    source_agent: "Scout",
    score: o.score,
    status: "new",
  }));

  const { error } = await supabase.from("opportunities").insert(rows);
  if (error) throw error;

  await supabase.from("agent_logs").insert({
    user_id: userId,
    agent: "Rhea",
    action: "scout_swept",
    detail: `Surfaced ${opportunities.length} qualified opportunities from live web signals.`,
  });

  return { inserted: opportunities.length };
}
