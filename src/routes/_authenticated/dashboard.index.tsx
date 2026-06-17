import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  TrendingUp,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  Compass,
  Activity,
} from "lucide-react";
import {
  agents,
  dashboardStats,
  opportunities,
  recommendations,
  tasks,
} from "@/lib/mock-data";

export const Route = createFileRoute("/_authenticated/dashboard/")({
  component: Dashboard,
});

function Dashboard() {
  const now = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="mx-auto max-w-7xl space-y-10">
      {/* Greeting */}
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-border/50 pb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-gold">{now} · 05:00 AM</p>
          <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">
            Good morning, Alex.
          </h1>
          <p className="mt-2 text-muted-foreground">
            Your team met overnight. Here's what matters today.
          </p>
        </div>
        <Link
          to="/dashboard/briefing"
          className="inline-flex items-center gap-2 rounded-sm bg-gold px-5 py-2.5 text-sm font-medium text-gold-foreground shadow-gold-glow transition hover:opacity-90"
        >
          Read full briefing <ArrowUpRight className="h-4 w-4" />
        </Link>
      </header>

      {/* Stat row */}
      <section className="grid gap-px overflow-hidden rounded-sm border border-border bg-border md:grid-cols-2 lg:grid-cols-5">
        <Stat label="Executive Score" value={`${dashboardStats.executiveScore}`} suffix="/100" hint="+4 vs yesterday" tone="gold" />
        <Stat label="New Opportunities" value={`${dashboardStats.newOpportunities}`} hint="Scout found overnight" />
        <Stat label="Revenue Opportunity" value={`$184K`} hint="across pipeline" />
        <Stat label="Tasks Due Today" value={`${dashboardStats.tasksDue}`} hint="2 high priority" />
        <Stat label="Risks Detected" value={`${dashboardStats.risksDetected}`} hint="1 needs you" tone="warn" />
      </section>

      {/* Main grid */}
      <section className="grid gap-8 lg:grid-cols-3">
        {/* Opportunities */}
        <Panel
          className="lg:col-span-2"
          icon={Compass}
          title="Today's Opportunities"
          eyebrow="From Scout & Sales"
          action={<Link to="/dashboard/opportunities" className="text-xs text-muted-foreground hover:text-gold">View all →</Link>}
        >
          <ul className="divide-y divide-border/50">
            {opportunities.map((o) => (
              <li key={o.title} className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="font-medium leading-snug">{o.title}</p>
                  <p className="mt-1.5 flex flex-wrap items-center gap-3 text-xs uppercase tracking-wider text-muted-foreground">
                    <span>{o.source}</span>
                    <Dot />
                    <span>Impact · {o.impact}</span>
                    <Dot />
                    <span>Difficulty · {o.difficulty}</span>
                  </p>
                </div>
                <span className="shrink-0 font-display text-lg text-gold">{o.value}</span>
              </li>
            ))}
          </ul>
        </Panel>

        {/* Recommendations */}
        <Panel icon={Sparkles} title="AI Recommendations" eyebrow="From your CEO">
          <ul className="space-y-5">
            {recommendations.map((r, i) => (
              <li key={i} className="border-l-2 border-gold/50 pl-4">
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  {r.agent} · {r.priority}
                </p>
                <p className="mt-1 text-sm leading-relaxed">{r.text}</p>
              </li>
            ))}
          </ul>
        </Panel>

        {/* Tasks */}
        <Panel icon={CheckCircle2} title="Tasks Due" eyebrow="Assigned by your team">
          <ul className="space-y-3">
            {tasks.map((t) => (
              <li key={t.title} className="flex items-center gap-3 rounded-sm border border-border/50 bg-surface px-3 py-2.5">
                <span className="h-3.5 w-3.5 rounded-sm border border-border" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">{t.title}</p>
                  <p className="text-xs text-muted-foreground">
                    Due {t.due} · {t.priority}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        {/* Agent activity */}
        <Panel
          className="lg:col-span-2"
          icon={Activity}
          title="Agent Activity"
          eyebrow="Overnight"
          action={<Link to="/dashboard/team" className="text-xs text-muted-foreground hover:text-gold">Open team →</Link>}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {agents.slice(0, 6).map((a) => (
              <div key={a.id} className="flex items-center gap-3 rounded-sm border border-border/50 bg-surface px-4 py-3">
                <span className="grid h-9 w-9 place-items-center rounded-sm bg-surface-elevated">
                  <a.icon className="h-4 w-4 text-gold" strokeWidth={1.75} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {a.name} <span className="text-muted-foreground">· {a.title}</span>
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {a.tasksCompleted} tasks · last report {a.lastReport}
                  </p>
                </div>
                <StatusDot status={a.status} />
              </div>
            ))}
          </div>
        </Panel>
      </section>
    </div>
  );
}

function Stat({
  label,
  value,
  suffix,
  hint,
  tone,
}: {
  label: string;
  value: string;
  suffix?: string;
  hint?: string;
  tone?: "gold" | "warn";
}) {
  return (
    <div className="bg-surface p-6">
      <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
      <p
        className={
          "mt-3 font-display text-4xl tracking-tight " +
          (tone === "gold" ? "text-gold" : tone === "warn" ? "text-[var(--warning)]" : "")
        }
      >
        {value}
        {suffix && <span className="text-base text-muted-foreground">{suffix}</span>}
      </p>
      {hint && (
        <p className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground">
          {tone === "warn" ? (
            <AlertTriangle className="h-3 w-3" />
          ) : (
            <TrendingUp className="h-3 w-3" />
          )}
          {hint}
        </p>
      )}
    </div>
  );
}

function Panel({
  icon: Icon,
  title,
  eyebrow,
  action,
  children,
  className = "",
}: {
  icon: typeof Compass;
  title: string;
  eyebrow?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={"rounded-sm border border-border bg-surface " + className}>
      <div className="flex items-center justify-between border-b border-border/50 px-6 py-4">
        <div className="flex items-center gap-3">
          <Icon className="h-4 w-4 text-gold" strokeWidth={1.75} />
          <div>
            <p className="text-sm font-medium">{title}</p>
            {eyebrow && (
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                {eyebrow}
              </p>
            )}
          </div>
        </div>
        {action}
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

function Dot() {
  return <span className="inline-block h-1 w-1 rounded-full bg-border" />;
}

function StatusDot({ status }: { status: string }) {
  const color =
    status === "Active"
      ? "bg-[var(--success)]"
      : status === "Reporting"
        ? "bg-gold"
        : "bg-muted-foreground/40";
  return (
    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
      <span className={"h-1.5 w-1.5 rounded-full " + color} />
      {status}
    </span>
  );
}
