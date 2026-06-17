import { createFileRoute } from "@tanstack/react-router";
import { agents } from "@/lib/mock-data";

export const Route = createFileRoute("/_authenticated/dashboard/settings")({
  head: () => ({ meta: [{ title: "Settings — 5AM CEO" }] }),
  component: Settings,
});

function Settings() {
  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <header className="border-b border-border/50 pb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-gold">Tune your team</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">AI Settings</h1>
      </header>

      <section className="rounded-sm border border-border bg-surface">
        <div className="border-b border-border/50 px-6 py-4">
          <p className="text-sm font-medium">Strategic focus</p>
          <p className="text-xs text-muted-foreground">
            Bias the team toward what matters this quarter.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 p-6">
          {["Growth", "Sales", "Efficiency", "Content", "Fundraising", "Operations"].map(
            (f, i) => (
              <button
                key={f}
                className={
                  "rounded-full border px-4 py-1.5 text-sm transition " +
                  (i === 0
                    ? "border-gold bg-gold/10 text-gold"
                    : "border-border text-muted-foreground hover:border-gold/40 hover:text-foreground")
                }
              >
                {f}
              </button>
            ),
          )}
        </div>
      </section>

      <section className="rounded-sm border border-border bg-surface">
        <div className="border-b border-border/50 px-6 py-4">
          <p className="text-sm font-medium">Agents</p>
          <p className="text-xs text-muted-foreground">
            Pause any executive or adjust how aggressive they are.
          </p>
        </div>
        <ul className="divide-y divide-border/50">
          {agents.map((a) => (
            <li key={a.id} className="flex items-center justify-between px-6 py-4">
              <div className="flex items-center gap-3">
                <a.icon className="h-4 w-4 text-gold" strokeWidth={1.75} />
                <div>
                  <p className="text-sm font-medium">
                    {a.name} <span className="text-muted-foreground">· {a.title}</span>
                  </p>
                </div>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                <span>Enabled</span>
                <span className="relative h-5 w-9 rounded-full bg-gold/30">
                  <span className="absolute right-0.5 top-0.5 h-4 w-4 rounded-full bg-gold" />
                </span>
              </label>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-sm border border-border bg-surface p-6">
        <p className="text-sm font-medium">Wake-up time</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Your brief is delivered just before this time.
        </p>
        <p className="mt-4 font-display text-5xl text-gold">05:00 AM</p>
      </section>
    </div>
  );
}
