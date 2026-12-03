import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Check, Globe, Pencil, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { currentTenant, tenantKey, canOperate, currentRole } from "@/lib/organization-context";
import { getDiscovery, reviewFinding, runDiscovery } from "@/lib/discovery/discovery.functions";
import { FIELD_LABELS, type FindingField } from "@/lib/discovery/rules";

const statusLabel = { website_verified: "Website-verified", ai_inferred: "AI-inferred", unknown: "Unknown", client_confirmed: "Client-confirmed" } as const;
type Finding = { id: string; field: FindingField; proposed_value: string; current_value: string | null; source_url: string; page_title: string; evidence: string; confidence: string; evidence_status: keyof typeof statusLabel; conflict: boolean; is_change_to_confirmed: boolean; review_status: string; final_value: string | null; reviewed_at: string | null };

/** Website discovery review. Shows nothing actionable where the discovery schema is not installed. */
export function DiscoveryPanel() {
  const qc = useQueryClient();
  const get = useServerFn(getDiscovery), run = useServerFn(runDiscovery), review = useServerFn(reviewFinding);
  const q = useQuery({ queryKey: ["discovery", ...tenantKey()], queryFn: () => get({ data: currentTenant() }) });
  const [url, setUrl] = useState(""); const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState<Record<string, string>>({});
  const operator = canOperate(currentRole());
  if (!q.data) return null;
  if (!q.data.available) return <section className="border-t border-border pt-6"><h2 className="font-display text-2xl">Website discovery</h2><p className="mt-2 text-sm text-muted-foreground">Website discovery is not enabled in this environment yet.</p></section>;
  const findings = q.data.findings as Finding[];
  const open = findings.filter(f => f.review_status === "proposed");
  const s = q.data.scorecard;
  async function start() {
    setBusy(true);
    try { const r = await run({ data: { ...currentTenant(), url } }); r.success ? toast.success(`Read ${r.pages} pages; ${r.saved} findings ready for review`) : toast.error(r.message); await qc.invalidateQueries({ queryKey: ["discovery"] }); }
    finally { setBusy(false); }
  }
  async function decide(f: Finding, action: "accepted" | "edited" | "rejected") {
    const needsReplace = action !== "rejected" && !!f.current_value;
    if (needsReplace && !window.confirm(`Replace existing "${FIELD_LABELS[f.field]}"?\n\nCurrent: ${f.current_value}\nNew: ${action === "edited" ? edit[f.id] : f.proposed_value}`)) return;
    const r = await review({ data: { ...currentTenant(), findingId: f.id, action, value: edit[f.id], replace: needsReplace } });
    r.ok ? toast.success("Saved") : toast.error(r.message);
    await qc.invalidateQueries();
  }
  return <section className="space-y-5 border-t border-border pt-6">
    <h2 className="flex items-center gap-2 font-display text-2xl"><Globe className="h-5 w-5 text-gold" />Website discovery</h2>
    <p className="text-sm text-muted-foreground">Read your public website and propose Business Brain facts with sources. Nothing becomes official until you accept it.</p>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{(Object.keys(statusLabel) as Array<keyof typeof statusLabel>).map(k => <div key={k} className="rounded-sm border border-border bg-surface p-3"><p className="text-2xl font-display">{s.counts[k]}<span className="text-sm text-muted-foreground">/{s.total}</span></p><p className="text-xs text-muted-foreground">{statusLabel[k]}</p></div>)}</div>
    {operator && <div className="flex gap-2"><input aria-label="Website address" placeholder="https://www.example.com" className="w-full rounded-sm border border-border bg-background px-3 py-2 text-sm" value={url} onChange={e => setUrl(e.target.value)} /><Button disabled={busy || url.length < 4} onClick={start}>{busy ? "Reading…" : "Discover"}</Button></div>}
    {open.length === 0 ? <p className="text-sm text-muted-foreground">No findings waiting for review.</p> : <ul className="space-y-3">{open.map(f => <li key={f.id} className="rounded-sm border border-border p-4">
      <div className="flex flex-wrap items-center gap-2 text-xs"><span className="font-medium uppercase tracking-wider text-gold">{FIELD_LABELS[f.field]}</span><span className="rounded-sm bg-muted px-1.5 py-0.5">{statusLabel[f.evidence_status]} · {f.confidence}</span>{f.conflict && <span className="rounded-sm bg-destructive/15 px-1.5 py-0.5 text-destructive">Conflicting sources</span>}{f.is_change_to_confirmed && <span className="rounded-sm bg-destructive/15 px-1.5 py-0.5 text-destructive">Changes a confirmed fact</span>}</div>
      {edit[f.id] !== undefined ? <textarea rows={2} className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm" value={edit[f.id]} onChange={e => setEdit({ ...edit, [f.id]: e.target.value })} /> : <p className="mt-2 text-sm">{f.proposed_value}</p>}
      {f.current_value && <p className="mt-1 text-xs text-muted-foreground">Currently: {f.current_value}</p>}
      {f.evidence && <blockquote className="mt-2 border-l-2 border-gold/50 pl-3 text-xs italic text-muted-foreground">“{f.evidence}”</blockquote>}
      {f.source_url && <a href={f.source_url} target="_blank" rel="noreferrer" className="mt-1 block text-xs text-gold underline">{f.page_title || f.source_url}</a>}
      {operator && <div className="mt-3 flex gap-2">
        {edit[f.id] !== undefined ? <Button size="sm" onClick={() => decide(f, "edited")}><Check />Save edit</Button> : <><Button size="sm" onClick={() => decide(f, "accepted")}><Check />Accept</Button><Button size="sm" variant="outline" onClick={() => setEdit({ ...edit, [f.id]: f.proposed_value })}><Pencil />Edit</Button></>}
        <Button size="sm" variant="ghost" onClick={() => decide(f, "rejected")}><X />Reject</Button></div>}
    </li>)}</ul>}
  </section>;
}
