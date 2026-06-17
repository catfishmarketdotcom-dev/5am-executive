import { createFileRoute } from "@tanstack/react-router";
import { agents } from "@/lib/mock-data";

export const Route = createFileRoute("/_authenticated/dashboard/team")({
  head: () => ({ meta: [{ title: "Executive Team — 5AM CEO" }] }),
  component: Team,
});

function Team() {
  return (
    <div className="mx-auto max-w-7xl space-y-10">
      <header className="border-b border-border/50 pb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-gold">Your boardroom</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">
          Executive Team
        </h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Seven specialised AI executives reporting to you. Tap any agent to review their
          activity and tune their behaviour.
        </p>
      </header>

      <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {agents.map((a) => (
          <article
            key={a.id}
            className="group relative overflow-hidden rounded-sm border border-border bg-surface p-7 transition hover:border-gold/60 hover:bg-surface-elevated"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <span className="grid h-12 w-12 place-items-center rounded-sm bg-surface-elevated">
                  <a.icon className="h-5 w-5 text-gold" strokeWidth={1.5} />
                </span>
                <div>
                  <p className="font-display text-2xl leading-tight">{a.name}</p>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">
                    {a.title}
                  </p>
                </div>
              </div>
              <span
                className={
                  "rounded-full px-2.5 py-0.5 text-[10px] uppercase tracking-wider " +
                  (a.status === "Active"
                    ? "bg-[var(--success)]/10 text-[var(--success)]"
                    : a.status === "Reporting"
                      ? "bg-gold/10 text-gold"
                      : "bg-muted text-muted-foreground")
                }
              >
                {a.status}
              </span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              {a.blurb}
            </p>

            <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-border/50 pt-5 text-xs">
              <Metric label="Tasks" value={`${a.tasksCompleted}`} />
              <Metric label="Confidence" value={`${Math.round(a.confidence * 100)}%`} />
              <Metric label="Performance" value={`${Math.round(a.performance * 100)}%`} />
            </dl>

            <div className="mt-5 flex items-center justify-between text-xs text-muted-foreground">
              <span>Last report · {a.lastReport}</span>
              <button className="text-gold transition hover:underline">View activity →</button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-display text-xl text-foreground">{value}</dd>
    </div>
  );
}
