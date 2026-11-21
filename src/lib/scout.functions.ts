import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const runScout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { runScoutForUser } = await import("@/lib/scout.server");
    const { executionHttpResponse } = await import("@/lib/execution-control.server");
    return executionHttpResponse(await runScoutForUser(context.supabase, context.userId));
  });
