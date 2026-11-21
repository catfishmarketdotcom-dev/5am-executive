import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Users,
  Sunrise,
  Compass,
  CheckSquare,
  MessageSquare,
  Inbox,
  Settings,
  Bell,
  Search,
  LogOut,
} from "lucide-react";
import { type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { profileQuery, businessQuery } from "@/lib/queries";

const nav = [
  { to: "/dashboard", label: "Command Center", icon: LayoutDashboard, exact: true },
  { to: "/dashboard/briefing", label: "Morning Brief", icon: Sunrise },
  { to: "/dashboard/inbox", label: "Social Inbox", icon: Inbox },
  { to: "/dashboard/team", label: "Executive Team", icon: Users },
  { to: "/dashboard/opportunities", label: "Opportunities", icon: Compass },
  { to: "/dashboard/tasks", label: "Tasks", icon: CheckSquare },
  { to: "/dashboard/conversations", label: "Agent Comms", icon: MessageSquare },
  { to: "/dashboard/settings", label: "Settings", icon: Settings },
];


export function DashboardShell({ children }: { children?: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: profile } = useQuery(profileQuery());
  const { data: business } = useQuery(businessQuery());

  const displayName = profile?.full_name ?? "Operator";
  const initials = (displayName.match(/\b\w/g) ?? ["O"]).slice(0, 2).join("").toUpperCase();
  const subline = business?.name ?? "Your workspace";

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="grid min-h-screen grid-cols-[56px_minmax(0,1fr)] bg-background text-foreground md:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="sticky top-0 flex h-screen min-w-0 flex-col border-r border-sidebar-border bg-sidebar">
        <Link to="/" className="flex items-center justify-center gap-2.5 py-6 md:justify-start md:px-6">
          <span className="grid h-8 w-8 place-items-center rounded-sm bg-gold font-mono text-xs font-bold tracking-tight text-gold-foreground">
            5A
          </span>
          <span className="hidden font-display text-lg tracking-tight md:inline">5AM&nbsp;CEO</span>
        </Link>
        <nav className="flex flex-col gap-0.5 px-1 md:px-3">
          {nav.map((item) => {
            const active = item.exact
              ? pathname === item.to
              : pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                title={item.label}
                aria-label={item.label}
                className={
                  "group flex items-center justify-center gap-3 rounded-sm px-2 py-3 text-sm transition md:justify-start md:px-3 md:py-2 " +
                  (active
                    ? "bg-sidebar-accent text-foreground"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-foreground")
                }
              >
                <item.icon
                  className={
                    "h-4 w-4 " + (active ? "text-gold" : "text-sidebar-foreground/60")
                  }
                  strokeWidth={1.75}
                />
                <span className="hidden md:inline">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto border-t border-sidebar-border p-2 md:p-4">
          <div className="flex items-center gap-3">
            <div className="hidden h-9 w-9 place-items-center rounded-full bg-surface-elevated font-mono text-xs md:grid">
              {initials}
            </div>
            <div className="hidden min-w-0 flex-1 md:block">
              <p className="truncate text-sm font-medium">{displayName}</p>
              <p className="truncate text-xs text-muted-foreground">{subline}</p>
            </div>
            <button
              type="button"
              onClick={signOut}
              title="Sign out"
              className="grid h-8 w-8 place-items-center rounded-sm text-muted-foreground transition hover:bg-sidebar-accent hover:text-foreground"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
      <main className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/50 bg-background/80 px-4 backdrop-blur-md md:px-8">
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <Search className="h-4 w-4" />
            <span className="hidden md:inline">Search briefings, opportunities, agents…</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden text-xs uppercase tracking-wider text-muted-foreground md:inline">
              Next brief · tomorrow 05:00
            </span>
            <button
              type="button"
              className="relative grid h-9 w-9 place-items-center rounded-sm border border-border bg-surface text-muted-foreground transition hover:text-foreground"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-gold" />
            </button>
          </div>
        </header>
        <div className="min-w-0 flex-1 px-4 py-8 md:px-8 md:py-10">{children ?? <Outlet />}</div>
      </main>
    </div>
  );
}
