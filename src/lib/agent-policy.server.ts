import type { SupabaseClient } from "@supabase/supabase-js";
import { pausedAgentIds, type AgentSetting } from "./execution";

export async function readAgentPolicy(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase.from("agent_settings")
    .select("agent,enabled,custom_prompt").eq("user_id", userId);
  if (error) throw new Error("Agent settings could not be read. Please retry; no agent work was started.");
  const settings = (data ?? []) as AgentSetting[];
  return { settings, paused: pausedAgentIds(settings) };
}