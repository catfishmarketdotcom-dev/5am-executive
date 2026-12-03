import { test, expect, beforeAll, afterAll } from "bun:test";
import postgres from "postgres";
import { readFile } from "node:fs/promises";
// Loopback laboratory only: literal 127.0.0.1:55456, disposable database, never production.
const root = postgres({ host: "127.0.0.1", port: 55456, username: "p56lab", database: "postgres", ssl: !1, max: 2 }), name = `p7_disc_${Date.now()}`;
let db;
const A = "11111111-1111-4111-8111-111111111111", B = "22222222-2222-4222-8222-222222222222", BA = "33333333-3333-4333-8333-333333333333", BA2 = "44444444-4444-4444-8444-444444444444", BB = "55555555-5555-4555-8555-555555555555";
const owner = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", admin = "a1aaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", member = "a2aaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", viewer = "cccccccc-cccc-4ccc-8ccc-cccccccccccc", outsider = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const as = (uid, run) => db.begin(async sql => { await sql.unsafe("SET LOCAL ROLE authenticated"); await sql`SELECT set_config('request.jwt.claim.sub',${uid},true),set_config('request.jwt.claim.role','authenticated',true)`; return run(sql); });
const err = async p => { try { await p; return null; } catch (e) { return e.code === "P0001" ? e.message : (e.code ?? e.message); } };
const F = (field, value, extra = {}) => ({ field, value, source_url: "https://acme.com/about", page_title: "About", evidence: "q", crawled_at: "2026-12-03T00:00:00Z", confidence: "high", evidence_status: "website_verified", ...extra });
async function run(uid, biz, findings, org = A) {
  const id = (await as(uid, s => s`SELECT p7_start_discovery(${org},${biz},'https://acme.com') AS id`))[0].id;
  await as(uid, s => s`SELECT p7_finish_discovery(${id},'completed',NULL,'[]',${s.json(findings)},0,0,NULL)`);
  return id;
}
beforeAll(async () => {
  await root.unsafe(`CREATE DATABASE ${name}`);
  db = postgres({ host: "127.0.0.1", port: 55456, username: "p56lab", database: name, ssl: !1, max: 5, onnotice: () => {} });
  await db.unsafe(await readFile("src/lib/automation/test-fixtures/bootstrap.sql", "utf8"));
  await db.unsafe(`ALTER TABLE org_businesses ADD COLUMN sector text, ADD COLUMN country text, ADD COLUMN location text, ADD COLUMN operating_model text, ADD COLUMN products_services text, ADD COLUMN target_customers text, ADD COLUMN competitors text, ADD COLUMN marketing_strategy text, ADD COLUMN voice_notes text, ADD COLUMN channels text[] DEFAULT '{}';
    CREATE TABLE org_monitor_keywords(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),organization_id uuid,business_id uuid,user_id uuid,keyword text,kind text, UNIQUE(organization_id,keyword));
    GRANT SELECT ON org_businesses TO authenticated;`);
  await db.unsafe(await readFile("docs/discovery/discovery-schema.sql", "utf8"));
  await db`INSERT INTO organizations(id) VALUES(${A}),(${B})`;
  await db`INSERT INTO org_businesses(id,organization_id,sector) VALUES(${BA},${A},'Existing confirmed sector'),(${BA2},${A},NULL),(${BB},${B},NULL)`;
  await db`INSERT INTO organization_memberships(organization_id,user_id,role) VALUES(${A},${owner},'owner'),(${A},${admin},'admin'),(${A},${member},'member'),(${A},${viewer},'viewer'),(${B},${outsider},'owner')`;
}, 30000);
afterAll(async () => { await db?.end(); await root.unsafe(`DROP DATABASE IF EXISTS ${name}`); await root.end(); });

test("permission boundaries: owner/admin may run; member/viewer/outsider may not", async () => {
  expect(await err(run(owner, BA, []))).toBeNull();
  expect(await err(run(admin, BA, []))).toBeNull();
  expect(await err(run(member, BA, []))).toBe("42501");
  expect(await err(run(viewer, BA, []))).toBe("42501");
  expect(await err(run(outsider, BA, []))).toBe("42501");
  expect(await err(run(owner, BB, [], A))).toBe("42501"); // business of another organisation
});
test("direct writes are impossible; only RPCs write", async () => {
  expect(await err(as(owner, s => s`INSERT INTO org_business_brain_findings(run_id,organization_id,business_id,field,proposed_value,confidence,evidence_status) VALUES(gen_random_uuid(),${A},${BA},'sector','x','high','unknown')`))).toBe("42501");
  expect(await err(as(owner, s => s`UPDATE org_business_brain_findings SET review_status='accepted'`))).toBe("42501");
});
test("cross-organisation and cross-business isolation on reads", async () => {
  await run(owner, BA, [F("location", "Lagos")]);
  await run(outsider, BB, [F("location", "Accra")], B);
  const mine = await as(owner, s => s`SELECT business_id FROM org_business_brain_findings`);
  expect(mine.every(r => r.business_id !== BB)).toBe(true);
  const theirs = await as(outsider, s => s`SELECT business_id,proposed_value FROM org_business_brain_findings`);
  expect(theirs.map(r => r.proposed_value)).toEqual(["Accra"]);
  const a2 = await as(owner, s => s`SELECT count(*)::int n FROM org_business_brain_findings WHERE business_id=${BA2}`);
  expect(a2[0].n).toBe(0);
});
test("accepting never silently replaces existing Brain information; approver and time recorded", async () => {
  await run(owner, BA, [F("sector", "AI software")]);
  const f = (await db`SELECT id FROM org_business_brain_findings WHERE business_id=${BA} AND field='sector' AND review_status='proposed'`)[0].id;
  expect(await err(as(owner, s => s`SELECT p7_review_finding(${f},'accepted',NULL,false,NULL)`))).toBe("55000");
  expect((await db`SELECT sector FROM org_businesses WHERE id=${BA}`)[0].sector).toBe("Existing confirmed sector");
  await as(owner, s => s`SELECT p7_review_finding(${f},'accepted',NULL,true,'Confirmed by owner')`);
  expect((await db`SELECT sector FROM org_businesses WHERE id=${BA}`)[0].sector).toBe("AI software");
  const row = (await db`SELECT reviewed_by,reviewed_at,review_status FROM org_business_brain_findings WHERE id=${f}`)[0];
  expect(row.reviewed_by).toBe(owner); expect(row.reviewed_at).not.toBeNull();
  const audit = await db`SELECT action,previous_value,final_value,actor FROM org_business_finding_reviews WHERE finding_id=${f}`;
  expect(audit).toEqual([{ action: "accepted", previous_value: "Existing confirmed sector", final_value: "AI software", actor: owner }]);
});
test("members cannot review; decisions are one-time; edit applies owner value; empty fields fill", async () => {
  await run(owner, BA, [F("products_services", "Scheduling"), F("location", "Abuja")]);
  const [l, p] = await db`SELECT id FROM org_business_brain_findings WHERE business_id=${BA} AND review_status='proposed' AND field IN('products_services','location') ORDER BY field`;
  expect(await err(as(member, s => s`SELECT p7_review_finding(${l.id},'accepted',NULL,false,NULL)`))).toBe("42501");
  expect(await err(as(viewer, s => s`SELECT p7_review_finding(${l.id},'accepted',NULL,false,NULL)`))).toBe("42501");
  expect(await err(as(outsider, s => s`SELECT p7_review_finding(${l.id},'accepted',NULL,false,NULL)`))).toBe("42501");
  await as(admin, s => s`SELECT p7_review_finding(${p.id},'edited','AI scheduling for clinics',false,NULL)`);
  expect((await db`SELECT products_services FROM org_businesses WHERE id=${BA}`)[0].products_services).toBe("AI scheduling for clinics");
  expect(await err(as(owner, s => s`SELECT p7_review_finding(${p.id},'rejected',NULL,false,NULL)`))).toBe("55000");
});
test("rejected findings change nothing and remain in append-only history", async () => {
  await run(owner, BA, [F("country", "Ghana")]);
  const f = (await db`SELECT id FROM org_business_brain_findings WHERE business_id=${BA} AND field='country' AND review_status='proposed'`)[0].id;
  await as(owner, s => s`SELECT p7_review_finding(${f},'rejected',NULL,false,'Wrong country')`);
  expect((await db`SELECT country FROM org_businesses WHERE id=${BA}`)[0].country).toBeNull();
  expect((await db`SELECT action,note FROM org_business_finding_reviews WHERE finding_id=${f}`)[0]).toEqual({ action: "rejected", note: "Wrong country" });
  expect(await err(db`UPDATE org_business_finding_reviews SET note='x'`)).toMatch(/append-only/);
  expect(await err(db`DELETE FROM org_business_brain_findings WHERE id=${f}`)).toMatch(/source history/);
});
test("repeated crawl supersedes open proposals but preserves decided ones", async () => {
  const before = (await db`SELECT count(*)::int n FROM org_business_brain_findings WHERE business_id=${BA} AND review_status IN('accepted','edited','rejected')`)[0].n;
  await run(owner, BA, [F("location", "Lagos v1")]);
  await run(owner, BA, [F("location", "Lagos v2")]);
  const open = await db`SELECT proposed_value FROM org_business_brain_findings WHERE business_id=${BA} AND field='location' AND review_status='proposed'`;
  expect(open.map(r => r.proposed_value)).toEqual(["Lagos v2"]);
  const after = (await db`SELECT count(*)::int n FROM org_business_brain_findings WHERE business_id=${BA} AND review_status IN('accepted','edited','rejected')`)[0].n;
  expect(after).toBe(before);
});
test("accepted Nova keyword becomes a monitoring keyword for that business only", async () => {
  await run(owner, BA, [F("monitor_keyword", "Acme Scheduler")]);
  const f = (await db`SELECT id FROM org_business_brain_findings WHERE field='monitor_keyword' AND review_status='proposed'`)[0].id;
  await as(owner, s => s`SELECT p7_review_finding(${f},'accepted',NULL,false,NULL)`);
  expect(await db`SELECT business_id,keyword FROM org_monitor_keywords`).toEqual([{ business_id: BA, keyword: "Acme Scheduler" }]);
});
test("failed run stores no findings and concurrent runs are refused", async () => {
  const id = (await as(owner, s => s`SELECT p7_start_discovery(${A},${BA2},'https://acme.com') AS id`))[0].id;
  expect(await err(as(owner, s => s`SELECT p7_start_discovery(${A},${BA2},'https://acme.com')`))).toBe("55P03");
  await as(owner, s => s`SELECT p7_finish_discovery(${id},'failed','AI_OUTPUT_INVALID','[]',${s.json([F("sector", "x")])},0,0,NULL)`);
  expect((await db`SELECT status,error_code FROM org_business_discovery_runs WHERE id=${id}`)[0]).toEqual({ status: "failed", error_code: "AI_OUTPUT_INVALID" });
  expect((await db`SELECT count(*)::int n FROM org_business_brain_findings WHERE run_id=${id}`)[0].n).toBe(0);
});
test("rollback removes only discovery objects and keeps approved business values", async () => {
  await db.unsafe(await readFile("docs/discovery/discovery-rollback.sql", "utf8"));
  const left = await db`SELECT count(*)::int n FROM pg_tables WHERE tablename LIKE 'org_business_%' AND tablename<>'org_businesses'`;
  expect(left[0].n).toBe(0);
  expect((await db`SELECT sector,products_services FROM org_businesses WHERE id=${BA}`)[0]).toEqual({ sector: "AI software", products_services: "AI scheduling for clinics" });
  await db.unsafe(await readFile("docs/discovery/discovery-schema.sql", "utf8")); // re-apply cleanly
});
