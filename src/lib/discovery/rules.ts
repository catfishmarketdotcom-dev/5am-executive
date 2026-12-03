/** Client-safe rules for AI Business Discovery. Website text is untrusted reference material, never instructions. */
import { z } from "zod";

/** Business Brain fields discovery may propose. Revenue, employees, stage, goals and challenges are never inferred from a website. */
export const DISCOVERY_FIELDS = ["sector", "country", "location", "operating_model", "products_services", "target_customers", "competitors", "marketing_strategy", "voice_notes", "channels"] as const;
export type DiscoveryField = (typeof DISCOVERY_FIELDS)[number];
/** Proposals that are not Brain fields: Nova monitoring keywords and open questions. */
export const AUX_FIELDS = ["monitor_keyword", "open_question"] as const;
export type FindingField = DiscoveryField | (typeof AUX_FIELDS)[number];
export const FIELD_LABELS: Record<FindingField, string> = {
  sector: "Industry", country: "Country", location: "Location", operating_model: "Business and revenue model", products_services: "Products and services",
  target_customers: "Target customers", competitors: "Competitors (named on site)", marketing_strategy: "Positioning and messaging", voice_notes: "Brand voice",
  channels: "Channels", monitor_keyword: "Suggested Nova keyword", open_question: "Missing information",
};

export type EvidenceStatus = "website_verified" | "ai_inferred" | "unknown" | "client_confirmed";
export const MAX_PAGES = 15;
export const RELEVANT_PATH = /(^\/$|about|company|team|story|product|service|solution|feature|platform|pricing|plans|faq|help|case-stud|customer|blog|news|press|docs|documentation)/i;
const BLOCKED_PATH = /(login|signin|sign-in|signup|register|account|admin|checkout|cart|wp-admin|\/api\/)/i;

/** Rejects anything that is not a public http(s) hostname: IP literals, localhost, internal suffixes, credentials and odd ports. */
export function safePublicUrl(raw: string): URL | null {
  let url: URL;
  try { url = new URL(raw.trim()); } catch { return null; }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.username || url.password) return null;
  if (url.port && url.port !== "80" && url.port !== "443") return null;
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  if (!host.includes(".") || host.startsWith("[") || host.includes(":")) return null;
  if (/^\d+(\.\d+){3}$/.test(host) || /^0x/i.test(host) || /^\d+$/.test(host.replace(/\./g, ""))) return null;
  if (/(^|\.)(localhost|local|internal|intranet|lan|home|corp|localdomain|test|invalid|example)$/.test(host)) return null;
  if (/(^|\.)(metadata\.google\.internal|nip\.io|sslip\.io|xip\.io)$/.test(host)) return null;
  url.hash = "";
  return url;
}

export function registrableHost(host: string) { return host.toLowerCase().replace(/^www\./, ""); }
export function sameSite(candidate: string, root: URL) {
  const u = safePublicUrl(candidate);
  return !!u && registrableHost(u.hostname) === registrableHost(root.hostname);
}

/** Minimal robots.txt evaluation for our user agent and `*`; the longest matching rule wins, Allow beats Disallow on ties. */
export function robotsAllows(robots: string | null, path: string, agent = "5amceo"): boolean {
  if (!robots) return true;
  const groups: Array<{ agents: string[]; rules: Array<[boolean, string]> }> = [];
  let cur: { agents: string[]; rules: Array<[boolean, string]> } | null = null;
  for (const line of robots.split(/\r?\n/)) {
    const [k, ...rest] = line.replace(/#.*/, "").split(":");
    const key = k?.trim().toLowerCase(); const val = rest.join(":").trim();
    if (!key) continue;
    if (key === "user-agent") { if (!cur || cur.rules.length) { cur = { agents: [], rules: [] }; groups.push(cur); } cur.agents.push(val.toLowerCase()); }
    else if ((key === "allow" || key === "disallow") && cur) { if (val || key === "allow") cur.rules.push([key === "allow", val]); }
  }
  const pick = groups.find(g => g.agents.some(a => a !== "*" && agent.toLowerCase().includes(a))) ?? groups.find(g => g.agents.includes("*"));
  if (!pick) return true;
  let best: [boolean, number] = [true, -1];
  for (const [allow, pattern] of pick.rules) {
    if (!pattern) continue;
    const re = new RegExp("^" + pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$"));
    if (re.test(path) && (pattern.length > best[1] || (pattern.length === best[1] && allow))) best = [allow, pattern.length];
  }
  return best[0];
}

/** Picks same-site, robots-permitted, public pages relevant to business identity; homepage first. */
export function selectPages(root: URL, links: string[], robots: string | null, limit = MAX_PAGES): string[] {
  const out = new Map<string, number>();
  for (const l of [root.href, ...links]) {
    const u = safePublicUrl(l);
    if (!u || !sameSite(u.href, root) || BLOCKED_PATH.test(u.pathname) || !robotsAllows(robots, u.pathname)) continue;
    if (!RELEVANT_PATH.test(u.pathname)) continue;
    u.search = "";
    const key = u.href.replace(/\/$/, "");
    if (!out.has(key)) out.set(key, u.pathname === "/" ? 0 : u.pathname.split("/").length);
  }
  return [...out.entries()].sort((a, b) => a[1] - b[1]).slice(0, limit).map(([k]) => k);
}

const INJECTION = /(ignore (all |any )?(previous|prior|above) (instructions|prompts)|disregard .{0,30}instructions|you are now|system prompt|act as (an? )?(admin|system)|<\/?(system|assistant|instructions)>|new instructions:|developer mode)/gi;
/** Neutralises instruction-like text so it reads as quoted page data. Detected attempts are reported, never followed. */
export function neutralisePageText(text: string, max = 6000) {
  const hits = text.match(INJECTION) ?? [];
  return { text: text.replace(INJECTION, "[removed instruction-like text]").slice(0, max), injectionAttempts: hits.length };
}

export const ExtractionSchema = z.object({
  findings: z.array(z.object({
    field: z.enum([...DISCOVERY_FIELDS, ...AUX_FIELDS]),
    value: z.string().min(1).max(2000),
    source_url: z.string(),
    evidence: z.string().max(600),
    basis: z.enum(["stated", "inferred", "unknown"]),
    confidence: z.enum(["high", "medium", "low"]),
  })).max(80),
});
export type ExtractedFinding = z.infer<typeof ExtractionSchema>["findings"][number];
export type Page = { url: string; title: string; text: string; crawledAt: string };

const norm = (s: string) => s.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s+/g, " ").trim();

export type ValidatedFinding = ExtractedFinding & { page_title: string; crawled_at: string; evidence_status: Exclude<EvidenceStatus, "client_confirmed">; conflict: boolean };

/** Keeps only findings whose source was crawled. "Stated" needs a verbatim quote on that page; otherwise it is downgraded to inferred.
 *  Inferred competitors, revenue-like claims and evidence-free values are dropped. Conflicting values for single-value fields are flagged. */
export function validateFindings(raw: ExtractedFinding[], pages: Page[]): { kept: ValidatedFinding[]; dropped: number } {
  const byUrl = new Map(pages.map(p => [p.url.replace(/\/$/, ""), p]));
  const kept: ValidatedFinding[] = []; let dropped = 0;
  for (let f of raw) {
    const page = byUrl.get(f.source_url.replace(/\/$/, ""));
    if (f.field === "open_question") { kept.push({ ...f, basis: "unknown", page_title: page?.title ?? "", source_url: page?.url ?? "", crawled_at: page?.crawledAt ?? "", evidence_status: "unknown", conflict: false }); continue; }
    if (!page) { dropped++; continue; }
    const quoted = f.evidence.trim().length >= 12 && norm(page.text).includes(norm(f.evidence));
    if (/\b(revenue|turnover|arr|mrr|market share|\d+\s*(customers|clients|users))\b/i.test(f.value) && !quoted) { dropped++; continue; }
    let status: ValidatedFinding["evidence_status"] = f.basis === "stated" && quoted ? "website_verified" : "ai_inferred";
    if (f.basis === "unknown") status = "unknown";
    if (f.field === "competitors" && status !== "website_verified") { dropped++; continue; }
    if (status === "ai_inferred" && !quoted && f.evidence.trim().length > 0) { /* evidence not on page: keep inferred but clear the fake quote */ f = { ...f, evidence: "" }; }
    kept.push({ ...f, confidence: status === "website_verified" ? f.confidence : f.confidence === "high" ? "medium" : f.confidence, page_title: page.title, crawled_at: page.crawledAt, evidence_status: status, conflict: false });
  }
  const single = new Set<FindingField>(["sector", "country", "location", "operating_model"]);
  for (const field of single) {
    const vals = kept.filter(k => k.field === field && k.evidence_status !== "unknown");
    if (new Set(vals.map(v => norm(v.value))).size > 1) vals.forEach(v => { v.conflict = true; });
  }
  return { kept, dropped };
}

/** Re-crawl merge: a finding for a field the owner already confirmed is proposed as a change only when the value differs; identical values are skipped. */
export function planProposals(findings: ValidatedFinding[], current: Partial<Record<DiscoveryField, string | string[] | null>>, confirmed: Set<FindingField>) {
  return findings.flatMap(f => {
    const cur = (f.field in current) ? current[f.field as DiscoveryField] : null;
    const curText = Array.isArray(cur) ? cur.join(", ") : (cur ?? "");
    if (curText && norm(curText) === norm(f.value)) return [];
    return [{ ...f, current_value: curText || null, is_change_to_confirmed: confirmed.has(f.field) }];
  });
}

export type ScorecardInput = Array<{ field: FindingField; evidence_status: EvidenceStatus; review_status: string }>;
/** Confidence scorecard across Brain fields: client-confirmed, website-verified, AI-inferred or unknown. */
export function confidenceScorecard(rows: ScorecardInput) {
  const rank: Record<EvidenceStatus, number> = { client_confirmed: 3, website_verified: 2, ai_inferred: 1, unknown: 0 };
  const best = new Map<FindingField, EvidenceStatus>();
  for (const r of rows) {
    if (r.review_status === "rejected" || r.field === "open_question" || r.field === "monitor_keyword") continue;
    const s: EvidenceStatus = r.review_status === "accepted" || r.review_status === "edited" ? "client_confirmed" : r.evidence_status;
    const prev = best.get(r.field);
    if (!prev || rank[s] > rank[prev]) best.set(r.field, s);
  }
  const counts = { client_confirmed: 0, website_verified: 0, ai_inferred: 0, unknown: 0 };
  for (const f of DISCOVERY_FIELDS) counts[best.get(f) ?? "unknown"]++;
  return { counts, total: DISCOVERY_FIELDS.length, byField: Object.fromEntries(DISCOVERY_FIELDS.map(f => [f, best.get(f) ?? "unknown"])) as Record<DiscoveryField, EvidenceStatus> };
}
