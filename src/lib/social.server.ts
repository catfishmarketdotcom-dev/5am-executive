import Firecrawl from "@mendable/firecrawl-js";
import { generateText, Output } from "ai";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";

export type RawMention = {
  platform: "reddit" | "x" | "web" | "news" | "forum";
  external_url: string;
  author: string | null;
  title: string | null;
  snippet: string;
  matched_keyword: string;
};

const ClassificationSchema = z.object({
  items: z
    .array(
      z.object({
        external_url: z.string(),
        sentiment: z.enum([
          "positive",
          "neutral",
          "negative",
          "angry",
          "excited",
          "confused",
        ]),
        intent: z.enum([
          "purchase",
          "question",
          "complaint",
          "praise",
          "recommendation_request",
          "comparison",
          "support",
          "spam",
          "other",
        ]),
        urgency: z.number().min(0).max(100),
        score: z.number().min(0).max(100),
        summary: z.string(),
        suggested_reply: z.string(),
      }),
    )
    .max(40),
});

function detectPlatform(url: string): RawMention["platform"] {
  if (/reddit\.com/i.test(url)) return "reddit";
  if (/(twitter|x)\.com/i.test(url)) return "x";
  if (/news\.google|bloomberg|reuters|techcrunch|forbes/i.test(url)) return "news";
  if (/forum|community|discourse|stackexchange/i.test(url)) return "forum";
  return "web";
}

function extractAuthor(url: string): string | null {
  const reddit = url.match(/reddit\.com\/user\/([^/?#]+)/i);
  if (reddit) return `u/${reddit[1]}`;
  const twitter = url.match(/(?:twitter|x)\.com\/([^/?#]+)/i);
  if (twitter && !["search", "home", "i"].includes(twitter[1])) return `@${twitter[1]}`;
  return null;
}

function buildQueries(keyword: string): string[] {
  const q = `"${keyword}"`;
  return [
    `site:reddit.com ${q}`,
    `site:twitter.com ${q} OR site:x.com ${q}`,
    `${q} review OR recommendation OR "looking for"`,
  ];
}

async function sweepKeyword(
  firecrawl: Firecrawl,
  keyword: string,
): Promise<RawMention[]> {
  const found: RawMention[] = [];
  for (const q of buildQueries(keyword)) {
    try {
      const res = await firecrawl.search(q, { limit: 5, tbs: "qdr:w" });
      const web =
        (res as { web?: Array<{ url?: string; title?: string; description?: string }> }).web ??
        ((res as { data?: Array<{ url?: string; title?: string; description?: string }> }).data ??
          []);
      for (const r of web) {
        if (!r.url) continue;
        found.push({
          platform: detectPlatform(r.url),
          external_url: r.url,
          author: extractAuthor(r.url),
          title: r.title ?? null,
          snippet: r.description ?? r.title ?? "",
          matched_keyword: keyword,
        });
      }
    } catch (err) {
      console.error("[social] search failed", q, err);
    }
  }
  return found;
}

export async function runSocialSweepForUser(
  supabase: SupabaseClient,
  userId: string,
): Promise<{ inserted: number; classified: number }> {
  const firecrawlKey = process.env.FIRECRAWL_API_KEY;
  const aiKey = process.env.LOVABLE_API_KEY;
  if (!firecrawlKey || !aiKey) {
    throw new Error("Social CEO requires FIRECRAWL_API_KEY and LOVABLE_API_KEY");
  }

  const [{ data: keywords }, { data: business }] = await Promise.all([
    supabase.from("monitor_keywords").select("keyword,kind").eq("user_id", userId),
    supabase.from("businesses").select("*").eq("user_id", userId).maybeSingle(),
  ]);

  if (!keywords || keywords.length === 0) {
    return { inserted: 0, classified: 0 };
  }

  const firecrawl = new Firecrawl({ apiKey: firecrawlKey });
  const raw: RawMention[] = [];
  for (const k of keywords) {
    raw.push(...(await sweepKeyword(firecrawl, k.keyword)));
  }

  // Drop URLs we already stored
  const urls = Array.from(new Set(raw.map((r) => r.external_url)));
  const { data: existing } = await supabase
    .from("mentions")
    .select("external_url")
    .eq("user_id", userId)
    .in("external_url", urls);
  const seen = new Set((existing ?? []).map((x) => x.external_url));

  const dedup = raw.filter((r, i, arr) => {
    if (seen.has(r.external_url)) return false;
    return arr.findIndex((x) => x.external_url === r.external_url) === i;
  });

  if (dedup.length === 0) return { inserted: 0, classified: 0 };

  // Classify + draft reply in one AI pass
  const gateway = createLovableAiGatewayProvider(aiKey);
  const businessCtx = business
    ? `You reply on behalf of: ${business.name} — ${business.sector ?? ""}.
Voice: ${business.voice_notes ?? "professional, helpful, concise"}.
Constraints: ${business.constraints ?? "none"}.`
    : "You reply on behalf of a small business. Voice: helpful and concise.";

  const batchInput = dedup
    .slice(0, 30)
    .map(
      (m, i) =>
        `[${i + 1}] platform=${m.platform} keyword="${m.matched_keyword}" url=${m.external_url}
title: ${m.title ?? "(none)"}
snippet: ${m.snippet}`,
    )
    .join("\n\n");

  let classified: z.infer<typeof ClassificationSchema>["items"] = [];
  try {
    const { output } = await generateText({
      model: gateway("google/gemini-2.5-flash"),
      system: `You are Iris, the Social CEO. For each mention, classify sentiment/intent/urgency, score how valuable it is for the founder (0-100 combining relevance × intent × urgency), write a one-line summary, and draft a suggested public reply in the founder's voice. Replies must be short (max 60 words), warm, on-brand, and never sound like a bot.

${businessCtx}`,
      prompt: `Classify the mentions below. Return an item for each with matching external_url.

${batchInput}`,
      output: Output.object({ schema: ClassificationSchema }),
    });
    classified = output.items;
  } catch (err) {
    console.error("[social] classification failed", err);
  }

  const byUrl = new Map(classified.map((c) => [c.external_url, c]));

  const rows = dedup.map((m) => {
    const c = byUrl.get(m.external_url);
    return {
      user_id: userId,
      platform: m.platform,
      external_url: m.external_url,
      author: m.author,
      title: m.title,
      snippet: m.snippet,
      matched_keyword: m.matched_keyword,
      sentiment: c?.sentiment ?? "neutral",
      intent: c?.intent ?? "other",
      urgency: c?.urgency ?? 20,
      score: c?.score ?? 30,
      summary: c?.summary ?? null,
      suggested_reply: c?.suggested_reply ?? null,
      status: "new" as const,
    };
  });

  const { error } = await supabase.from("mentions").insert(rows);
  if (error) throw error;

  await supabase.from("agent_logs").insert({
    user_id: userId,
    agent: "Iris",
    action: "social_sweep",
    detail: `Swept ${keywords.length} keywords, ingested ${rows.length} new mentions (${classified.length} classified).`,
  });

  return { inserted: rows.length, classified: classified.length };
}

export async function regenerateReplyForMention(
  supabase: SupabaseClient,
  userId: string,
  mentionId: string,
  tone: string,
): Promise<{ suggested_reply: string }> {
  const aiKey = process.env.LOVABLE_API_KEY;
  if (!aiKey) throw new Error("LOVABLE_API_KEY is not configured");

  const [{ data: mention }, { data: business }] = await Promise.all([
    supabase
      .from("mentions")
      .select("*")
      .eq("id", mentionId)
      .eq("user_id", userId)
      .maybeSingle(),
    supabase.from("businesses").select("*").eq("user_id", userId).maybeSingle(),
  ]);

  if (!mention) throw new Error("Mention not found");

  const gateway = createLovableAiGatewayProvider(aiKey);
  const { text } = await generateText({
    model: gateway("google/gemini-2.5-flash"),
    system: `You are Iris, the Social CEO. Draft ONE reply the founder can post. Max 60 words. Tone: ${tone}. Never sound like AI. No hashtags unless the platform expects them.

Business: ${business?.name ?? "our company"} — ${business?.sector ?? ""}
Voice: ${business?.voice_notes ?? "professional and warm"}`,
    prompt: `Platform: ${mention.platform}
Original post title: ${mention.title ?? "(none)"}
Original post: ${mention.snippet}
Author: ${mention.author ?? "unknown"}

Write the reply.`,
  });

  const reply = text.trim();
  await supabase
    .from("mentions")
    .update({ suggested_reply: reply })
    .eq("id", mentionId)
    .eq("user_id", userId);

  return { suggested_reply: reply };
}
