import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

export const generateBrief = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ regenerate: z.boolean().default(false) }).default({ regenerate: false }).parse(input))
  .handler(async ({ context, data }) => {
    const { generateBriefForUser } = await import("@/lib/briefs.server");
    return generateBriefForUser(context.supabase, context.userId, data);
  });
