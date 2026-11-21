import { pageMeta } from "@/lib/page-meta";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, MessageSquare } from "lucide-react";
import { agentLogsQuery } from "@/lib/queries";
import { resolveAgent } from "@/lib/agents";

export const Route = createFileRoute("/_authenticated/dashboard/conversations")({
  head: () => pageMeta("Agent Conversations — 5AM CEO", "Review recorded actions from your AI executive team."),
  loader: ({ context }) => context.queryClient.ensureQueryData(agentLogsQuery(100)),
  component: Convos,
});

function Convos() {
  const { data: logs } = useSuspenseQuery(agentLogsQuery(100));

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <header className="border-b border-border/50 pb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-gold">The night shift</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">
          Agent Activity
        </h1>
        <p className="mt-2 text-muted-foreground">
          Every action your AI executives took, in order.
        </p>
      </header>

      {logs.length === 0 ? (
        <div className="rounded-sm border border-dashed border-border bg-surface p-12 text-center">
          <MessageSquare className="mx-auto h-8 w-8 text-gold" strokeWidth={1.5} />
          <h2 className="mt-4 font-display text-2xl">No agent activity yet.</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Activity is recorded as your team works on briefs and opportunities.
          </p>
          <Link
            to="/dashboard/briefing"
            className="mt-6 inline-flex items-center gap-2 rounded-sm bg-gold px-5 py-2.5 text-sm font-medium text-gold-foreground transition hover:opacity-90"
          >
            Generate a brief
          </Link>
        </div>
      ) : (
        <ol className="space-y-4">
          {logs.map((m) => {
            const agent = resolveAgent(m.agent);
            const time = new Date(m.created_at).toLocaleString(undefined, {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            });
            return (
              <li
                key={m.id}
                className="rounded-sm border border-border bg-surface p-5 transition hover:border-gold/40"
              >
                <div className="flex items-center justify-between text-xs uppercase tracking-wider text-muted-foreground">
                  <span className="flex items-center gap-2">
                    <span className="font-medium text-foreground">
                      {agent?.name ?? m.agent}
                    </span>
                    <ArrowRight className="h-3 w-3" />
                    <span className="font-medium text-foreground">{m.action}</span>
                  </span>
                  <span>{time}</span>
                </div>
                {m.detail && <p className="mt-3 leading-relaxed">{m.detail}</p>}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
