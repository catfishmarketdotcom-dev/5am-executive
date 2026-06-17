import { createFileRoute } from "@tanstack/react-router";
import { opportunities } from "@/lib/mock-data";

export const Route = createFileRoute("/_authenticated/dashboard/opportunities")({
  head: () => ({ meta: [{ title: "Opportunities — 5AM CEO" }] }),
  component: Opps,
});

function Opps() {
  return (
    <div className="mx-auto max-w-6xl space-y-10">
      <header className="border-b border-border/50 pb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-gold">From Scout & Sales</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">
          Opportunity Database
        </h1>
        <p className="mt-2 text-muted-foreground">
          Every signal your team surfaced overnight. Save, archive, or pursue.
        </p>
      </header>

      <div className="overflow-hidden rounded-sm border border-border bg-surface">
        <table className="w-full text-sm">
          <thead className="border-b border-border/60 bg-surface-elevated text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-6 py-3 font-medium">Opportunity</th>
              <th className="px-6 py-3 font-medium">Source</th>
              <th className="px-6 py-3 font-medium">Impact</th>
              <th className="px-6 py-3 font-medium">Difficulty</th>
              <th className="px-6 py-3 text-right font-medium">Value</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {opportunities.map((o) => (
              <tr key={o.title} className="transition hover:bg-surface-elevated">
                <td className="max-w-md px-6 py-4 font-medium">{o.title}</td>
                <td className="px-6 py-4 text-muted-foreground">{o.source}</td>
                <td className="px-6 py-4 text-muted-foreground">{o.impact}</td>
                <td className="px-6 py-4 text-muted-foreground">{o.difficulty}</td>
                <td className="px-6 py-4 text-right font-display text-lg text-gold">
                  {o.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
