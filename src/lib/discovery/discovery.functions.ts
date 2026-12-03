import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { tenantInput } from "../organization-context";

const UNAVAILABLE = { available: false as const };
/* Discovery tables exist only where the staging schema was applied; elsewhere every call reports "unavailable" and writes nothing. */
const missing = (e: { code?: string } | null) => !!e && ["42P01", "PGRST205", "PGRST202", "42883"].includes(e.code ?? "");

export const getDiscovery = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(tenantInput).handler(async ({ context, data }) => {
  const { requireOrganization } = await import("../organizations.server");
  const scope = await requireOrganization(context.supabase, context.userId, data, "read");
  if (!scope.business) return UNAVAILABLE;
  const db = context.supabase as unknown as { from: (t: string) => any };
  const org = data.organizationId, biz = scope.business.id;
  const runs = await db.from("org_business_discovery_runs").select("id,website_url,status,error_code,pages,injection_attempts,dropped_findings,usage,started_at,finished_at").eq("organization_id", org).eq("business_id", biz).order("started_at", { ascending: false }).limit(10);
  if (missing(runs.error)) return UNAVAILABLE;
  if (runs.error) throw new Error("Discovery history could not be read.");
  const findings = await db.from("org_business_brain_findings").select("id,run_id,field,proposed_value,current_value,source_url,page_title,evidence,crawled_at,extracted_at,confidence,evidence_status,conflict,is_change_to_confirmed,review_status,final_value,reviewed_by,reviewed_at").eq("organization_id", org).eq("business_id", biz).order("extracted_at", { ascending: false }).limit(300);
  if (findings.error) throw new Error("Findings could not be read.");
  const { confidenceScorecard } = await import("./rules");
  return { available: true as const, runs: runs.data ?? [], findings: findings.data ?? [], scorecard: confidenceScorecard(findings.data ?? []) };
});

export const runDiscovery = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(tenantInput.extend({ url: z.string().min(4).max(500) })).handler(async ({ context, data }) => {
    const { requireOrganization } = await import("../organizations.server");
    const scope = await requireOrganization(context.supabase, context.userId, data, "operate");
    if (!scope.business) throw new Error("Select a business first.");
    const { safePublicUrl, planProposals } = await import("./rules");
    const root = safePublicUrl(data.url);
    if (!root) return { success: false as const, message: "Enter a public website address. Private or internal addresses are not allowed." };
    const fcKey = process.env["FIRECRAWL_API_KEY"], aiKey = process.env["LOVABLE_API_KEY"];
    if (!fcKey || !aiKey) return { success: false as const, message: "Website reading or AI is not configured." };
    const rpc = context.supabase.rpc.bind(context.supabase) as unknown as (n: string, a: object) => Promise<{ data: any; error: { code?: string; message?: string } | null }>;
    const started = await rpc("p7_start_discovery", { p_org: data.organizationId, p_business: scope.business.id, p_url: root.href });
    if (missing(started.error)) return { success: false as const, message: "Website discovery is not enabled in this environment." };
    if (started.error) return { success: false as const, message: started.error.code === "55P03" ? "A discovery is already running for this business." : "Discovery could not start." };
    const { discoverWebsite } = await import("./engine.server");
    const { firecrawlProvider, gatewayExtractor } = await import("./providers.server");
    const result = await discoverWebsite(root.href, firecrawlProvider(fcKey), gatewayExtractor(aiKey));
    if (!result.success || result.status === "paused") {
      await rpc("p7_finish_discovery", { p_run: started.data, p_status: "failed", p_error: result.success ? "PAUSED" : result.error.code, p_pages: [], p_findings: [], p_injections: 0, p_dropped: 0, p_usage: result.usage ?? null });
      return { success: false as const, message: result.success ? "Paused." : result.error.message };
    }
    const b = scope.business as Record<string, any>;
    const prior = await (context.supabase as any).from("org_business_finding_reviews").select("field").eq("organization_id", data.organizationId).eq("business_id", b.id).neq("action", "rejected").limit(500);
    const confirmed = new Set<any>((prior.data ?? []).map((r: { field: string }) => r.field));
    const proposals = planProposals(result.data.findings, b, confirmed);
    const fin = await rpc("p7_finish_discovery", { p_run: started.data, p_status: "completed", p_error: null, p_pages: result.data.pages, p_findings: proposals, p_injections: result.data.injectionAttempts, p_dropped: result.data.dropped, p_usage: result.usage ?? null });
    if (fin.error) return { success: false as const, message: "Findings could not be saved. Nothing was changed." };
    return { success: true as const, saved: Number(fin.data ?? 0), pages: result.data.pages.length };
  });

export const reviewFinding = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(tenantInput.extend({ findingId: z.string().uuid(), action: z.enum(["accepted", "edited", "rejected"]), value: z.string().max(2000).optional(), replace: z.boolean().default(false), note: z.string().max(500).optional() }))
  .handler(async ({ context, data }) => {
    const { requireOrganization } = await import("../organizations.server");
    await requireOrganization(context.supabase, context.userId, data, "operate");
    const rpc = context.supabase.rpc.bind(context.supabase) as unknown as (n: string, a: object) => Promise<{ data: any; error: { code?: string } | null }>;
    const r = await rpc("p7_review_finding", { p_finding: data.findingId, p_action: data.action, p_value: data.value ?? null, p_replace: data.replace, p_note: data.note ?? null });
    if (!r.error) return { ok: true as const };
    return { ok: false as const, message: r.error.code === "55000" ? "This replaces existing business information or was already decided. Confirm replacement to continue." : missing(r.error) ? "Website discovery is not enabled in this environment." : "Review could not be saved." };
  });
