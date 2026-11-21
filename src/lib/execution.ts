import { resolveAgent, type AgentRole } from "./agents";

export type ExecutionCode = "MISSING_CONFIG" | "SEARCH_FAILED" | "AI_FAILED" | "RATE_LIMITED" | "DATA_FAILED";
export type ExecutionTiming = { nextAllowedAt: string; lastStartedAt: string; serverNow: string };
export type ExecutionResult<T> =
  | { success: true; status: "success" | "no_results"; data: T; execution?: ExecutionTiming }
  | { success: true; status: "paused"; data: null }
  | { success: false; error: { code: ExecutionCode; message: string; retryAfterSeconds?: number; nextAllowedAt?: string; lastStartedAt?: string; serverNow?: string } };

export function executionFailure(code: ExecutionCode, message: string): ExecutionResult<never> {
  return { success: false, error: { code, message } };
}

export function providerFailure(error: unknown, stage: "SEARCH_FAILED" | "AI_FAILED") {
  const status = typeof error === "object" && error !== null
    ? ("statusCode" in error ? error.statusCode : "status" in error ? error.status : null)
    : null;
  return executionFailure(status === 429 ? "RATE_LIMITED" : stage,
    status === 429 ? "The service rate limit was reached. Please try again later."
      : stage === "SEARCH_FAILED" ? "Live search failed. Please retry; contact the app owner if it continues."
      : "AI analysis failed. No new results were saved. Please retry.");
}

export type AgentSetting = { agent: string; enabled: boolean; custom_prompt?: string | null };
export function pausedAgentIds(settings: AgentSetting[]): Set<AgentRole> {
  return new Set(settings.filter(s => s.enabled === false).flatMap(s => {
    const agent = resolveAgent(s.agent);
    return agent ? [agent.id] : [];
  }));
}
export function activeAssignment(value: string, paused: Set<AgentRole>): AgentRole | null {
  const aliases: Record<string, AgentRole> = { scout: "scout", sales: "sales", research: "research", social: "social", content: "content", finance: "finance", operations: "operations", ceo: "ceo" };
  const role = resolveAgent(value)?.id ?? aliases[value.trim().toLowerCase()];
  return role && !paused.has(role) ? role : null;
}
export function requiresOnboarding(profile: { onboarded_at: string | null } | null): boolean {
  return !profile?.onboarded_at;
}