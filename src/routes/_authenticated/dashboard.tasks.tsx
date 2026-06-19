import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";
import { tasksQuery } from "@/lib/queries";
import { resolveAgent } from "@/lib/agents";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/dashboard/tasks")({
  head: () => ({ meta: [{ title: "Tasks — 5AM CEO" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(tasksQuery()),
  component: Tasks,
});

function Tasks() {
  const { data: tasks } = useSuspenseQuery(tasksQuery());
  const qc = useQueryClient();

  async function toggle(id: string, current: string) {
    const next = current === "done" ? "pending" : "done";
    const { error } = await supabase.from("tasks").update({ status: next }).eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    qc.invalidateQueries({ queryKey: ["tasks"] });
  }

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <header className="border-b border-border/50 pb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-gold">Decisions only you can make</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">Tasks</h1>
      </header>
      {tasks.length === 0 ? (
        <div className="rounded-sm border border-dashed border-border bg-surface p-12 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-gold" strokeWidth={1.5} />
          <h2 className="mt-4 font-display text-2xl">No tasks yet.</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Tasks appear when your team surfaces decisions in your morning brief.
          </p>
          <Link
            to="/dashboard/briefing"
            className="mt-6 inline-flex items-center gap-2 rounded-sm bg-gold px-5 py-2.5 text-sm font-medium text-gold-foreground transition hover:opacity-90"
          >
            Generate a brief
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {tasks.map((t) => {
            const owner = resolveAgent(t.agent);
            const done = t.status === "done";
            return (
              <li
                key={t.id}
                className="flex items-center gap-4 rounded-sm border border-border bg-surface px-5 py-4 transition hover:bg-surface-elevated"
              >
                <button
                  onClick={() => toggle(t.id, t.status)}
                  aria-label={done ? "Mark pending" : "Mark done"}
                  className={
                    "grid h-5 w-5 place-items-center rounded-sm border " +
                    (done ? "border-gold bg-gold/20 text-gold" : "border-border")
                  }
                >
                  {done && <CheckCircle2 className="h-3.5 w-3.5" />}
                </button>
                <div className="min-w-0 flex-1">
                  <p className={"font-medium " + (done ? "text-muted-foreground line-through" : "")}>
                    {t.title}
                  </p>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">
                    {t.due_date ? `Due ${t.due_date}` : "No due date"} · P{t.priority} ·{" "}
                    {owner?.name ?? t.agent ?? "Team"}
                  </p>
                  {t.detail && (
                    <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{t.detail}</p>
                  )}
                </div>
                <span className="rounded-sm border border-border px-3 py-1 text-xs uppercase tracking-wider text-muted-foreground">
                  {t.status}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
