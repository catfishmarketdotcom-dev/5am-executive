import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const runSocialSweep = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { runSocialSweepForUser } = await import("@/lib/social.server");
    const { executionHttpResponse } = await import("@/lib/execution-control.server");
    return executionHttpResponse(await runSocialSweepForUser(context.supabase, context.userId));
  });

export const regenerateReply = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        mentionId: z.string().uuid(),
        tone: z.string().min(1).max(40).default("warm, professional"),
      })
      .parse(data),
  )
  .handler(async ({ context, data }) => {
    const { regenerateReplyForMention } = await import("@/lib/social.server");
    return regenerateReplyForMention(
      context.supabase,
      context.userId,
      data.mentionId,
      data.tone,
    );
  });
