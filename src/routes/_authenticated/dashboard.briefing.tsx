import { createFileRoute } from "@tanstack/react-router";
import { Sunrise } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/briefing")({
  head: () => ({ meta: [{ title: "Morning Brief — 5AM CEO" }] }),
  component: Briefing,
});

function Briefing() {
  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-10 text-center">
        <Sunrise className="mx-auto h-6 w-6 text-gold" strokeWidth={1.5} />
        <p className="mt-3 text-xs uppercase tracking-[0.25em] text-gold">
          Delivered 04:59 AM
        </p>
        <h1 className="mt-3 font-display text-5xl tracking-tight">Good morning, Alex.</h1>
        <p className="mt-3 text-muted-foreground">
          Two opportunities worth your attention. One quiet risk. Three decisions for today.
        </p>
      </header>

      <article className="space-y-10 rounded-sm border border-border bg-surface p-10 shadow-elegant">
        <Section title="Today's top opportunity">
          <p>
            <strong className="text-foreground">Lumen Robotics</strong> sent an inbound
            requesting a consulting retainer ($36K/yr). Marcus rates it 79% likely to
            close if you reply within 36 hours. Draft is ready in your inbox.
          </p>
        </Section>

        <Section title="Today's biggest risk">
          <p>
            Engineering velocity dropped 14% this week. Theo traced it to a code-review
            bottleneck on the platform team. His proposed plan: pair-review windows and
            a temporary on-call rotation. Approve to dispatch.
          </p>
        </Section>

        <Section title="Top 3 priorities">
          <ol className="list-decimal space-y-2 pl-5">
            <li>Reply to Lumen Robotics inbound.</li>
            <li>Approve Q4 hiring plan — Elena cleared two unlocks.</li>
            <li>Decide on UK Department of Health tender by Thursday.</li>
          </ol>
        </Section>

        <Section title="Revenue">
          <p>
            Pipeline up 12% MoM. Forecast quarter close: <span className="text-gold">$214K</span>{" "}
            (79% confidence). Two stalled deals re-engaged overnight.
          </p>
        </Section>

        <Section title="A word from Avery">
          <p className="italic">
            "You don't need to do more today, you need to decide three things. Reply,
            approve, choose. The rest of the team will execute on whatever you greenlight
            before lunch."
          </p>
        </Section>
      </article>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <p className="mb-3 text-xs uppercase tracking-[0.2em] text-gold">{title}</p>
      <div className="text-base leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}
