import { createFileRoute } from "@tanstack/react-router";
import { tasks } from "@/lib/mock-data";

export const Route = createFileRoute("/_authenticated/dashboard/tasks")({
  head: () => ({ meta: [{ title: "Tasks — 5AM CEO" }] }),
  component: Tasks,
});

function Tasks() {
  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <header className="border-b border-border/50 pb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-gold">Decisions only you can make</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">Tasks</h1>
      </header>
      <ul className="space-y-3">
        {tasks.map((t) => (
          <li
            key={t.title}
            className="flex items-center gap-4 rounded-sm border border-border bg-surface px-5 py-4 transition hover:bg-surface-elevated"
          >
            <span className="h-4 w-4 rounded-sm border border-border" />
            <div className="min-w-0 flex-1">
              <p className="font-medium">{t.title}</p>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                Due {t.due} · Priority {t.priority} · Owner {t.owner}
              </p>
            </div>
            <button className="rounded-sm border border-border px-3 py-1.5 text-xs text-muted-foreground transition hover:border-gold hover:text-gold">
              Open
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
