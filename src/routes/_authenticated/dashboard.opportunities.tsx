import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Compass } from "lucide-react";
import { opportunitiesQuery } from "@/lib/queries";
import { resolveAgent } from "@/lib/agents";

export const Route = createFileRoute("/_authenticated/dashboard/opportunities")({
  head: () => ({ meta: [{ title: "Opportunities — 5AM CEO" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(opportunitiesQuery()),
  component: Opps,
});

function Opps() {
  const { data: opportunities } = useSuspenseQuery(opportunitiesQuery());

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      <header className="border-b border-border/50 pb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-gold">From your AI team</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">
          Opportunity Database
        </h1>
        <p className="mt-2 text-muted-foreground">
          Every signal your team surfaced overnight. Save, archive, or pursue.
        </p>
      </header>

      {opportunities.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="overflow-hidden rounded-sm border border-border bg-surface">
          <table className="w-full text-sm">
            <thead className="border-b border-border/60 bg-surface-elevated text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-6 py-3 font-medium">Opportunity</th>
                <th className="px-6 py-3 font-medium">Source</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 text-right font-medium">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {opportunities.map((o) => {
                const agent = resolveAgent(o.source_agent);
                return (
                  <tr key={o.id} className="transition hover:bg-surface-elevated">
                    <td className="max-w-md px-6 py-4">
                      <p className="font-medium leading-snug">{o.title}</p>
                      {o.summary && (
                        <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                          {o.summary}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {agent?.name ?? o.source_agent}
                    </td>
                    <td className="px-6 py-4 text-xs uppercase tracking-wider text-muted-foreground">
                      {o.status}
                    </td>
                    <td className="px-6 py-4 text-right font-display text-lg text-gold">
                      {Number(o.score).toFixed(0)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-sm border border-dashed border-border bg-surface p-12 text-center">
      <Compass className="mx-auto h-8 w-8 text-gold" strokeWidth={1.5} />
      <h2 className="mt-4 font-display text-2xl">No opportunities yet.</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
        Scout surfaces opportunities each morning as part of your brief.
      </p>
      <Link
        to="/dashboard/briefing"
        className="mt-6 inline-flex items-center gap-2 rounded-sm bg-gold px-5 py-2.5 text-sm font-medium text-gold-foreground transition hover:opacity-90"
      >
        Generate a brief
      </Link>
    </div>
  );
}
