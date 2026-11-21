import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { requiresOnboarding } from "@/lib/execution";
import { DashboardShell } from "@/components/dashboard-shell";

export const Route = createFileRoute("/_authenticated/dashboard")({
  beforeLoad: async ({ context }) => {
    const { data: profile, error } = await supabase.from("profiles")
      .select("onboarded_at").eq("id", context.user.id).maybeSingle();
    if (error) throw new Error("Your profile could not be checked. Please retry.");
    if (requiresOnboarding(profile)) throw redirect({ to: "/onboarding" });
  },
  component: () => (
    <DashboardShell>
      <Outlet />
    </DashboardShell>
  ),
});
