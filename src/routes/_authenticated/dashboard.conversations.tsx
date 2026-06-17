import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { agentMessages } from "@/lib/mock-data";

export const Route = createFileRoute("/_authenticated/dashboard/conversations")({
  head: () => ({ meta: [{ title: "Agent Conversations — 5AM CEO" }] }),
  component: Convos,
});

function Convos() {
  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <header className="border-b border-border/50 pb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-gold">The night shift</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">
          Agent Conversations
        </h1>
        <p className="mt-2 text-muted-foreground">
          What your executives discussed while you slept.
        </p>
      </header>
      <ol className="space-y-4">
        {agentMessages.map((m, i) => (
          <li
            key={i}
            className="rounded-sm border border-border bg-surface p-5 transition hover:border-gold/40"
          >
            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-muted-foreground">
              <span className="flex items-center gap-2">
                <span className="font-medium text-foreground">{m.from}</span>
                <ArrowRight className="h-3 w-3" />
                <span className="font-medium text-foreground">{m.to}</span>
              </span>
              <span>
                {m.time} · {m.priority}
              </span>
            </div>
            <p className="mt-3 leading-relaxed">{m.message}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
