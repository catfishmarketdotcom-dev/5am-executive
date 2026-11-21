import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

export const getExecutionState = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data: business, error: businessError } = await supabase.from("businesses").select("id").eq("user_id", userId).order("created_at", { ascending: false }).order("id").limit(1).maybeSingle();
    if (businessError) throw new Error("Business settings could not be read.");
    const [limits, policies, role] = await Promise.all([
      business ? supabase.from("agent_execution_limits").select("agent_key,last_started_at,next_allowed_at").eq("business_id", business.id) : Promise.resolve({ data: [], error: null }),
      supabase.from("agent_execution_policies").select("agent_key,cooldown_seconds"),
      supabase.rpc("has_role", { _user_id: userId, _role: "admin" }),
    ]);
    if (limits.error || policies.error || role.error) throw new Error("Execution settings could not be read.");
    return { businessId: business?.id ?? null, limits: limits.data ?? [], policies: policies.data ?? [], isAdmin: role.data === true, serverNow: new Date().toISOString() };
  });

export const administerExecution = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ businessId: z.string().uuid(), agent: z.enum(["ceo", "scout", "research", "social", "sales", "content", "finance", "operations"]), seconds: z.number().int().min(1).max(86400).nullable(), reset: z.boolean(), reason: z.string().trim().min(5).max(500) }).parse(data))
  .handler(async ({ context, data }) => {
    const { supabase, userId } = context;
    const { data: admin, error: roleError } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
    if (roleError || admin !== true) throw new Error("Administrator permission required.");
    const { error } = await supabase.rpc("p1_admin_execution", { p_business: data.businessId, p_agent: data.agent, p_seconds: data.seconds ?? 0, p_reset: data.reset, p_reason: data.reason });
    if (error) throw new Error("Execution settings could not be updated.");
    return { success: true };
  });