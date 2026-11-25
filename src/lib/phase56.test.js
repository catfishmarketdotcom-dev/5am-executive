import { test, expect } from "bun:test";
import { canonicalJson, signDelivery, verifyDelivery } from "./automation-signing";

const base = { eventId: "11111111-1111-4111-8111-111111111111", deliveryId: "22222222-2222-4222-8222-222222222222", now: 1_800_000_000_000 };
const body = canonicalJson({ b: 2, a: { z: 1, y: [3, { k: "v" }] } });
const keys = { k1: "old-secret-value", k2: "new-secret-value" };

test("canonical JSON sorts keys and removes whitespace", () => {
  expect(body).toBe('{"a":{"y":[3,{"k":"v"}],"z":1},"b":2}');
});
test("valid signature is accepted", async () => {
  const headers = await signDelivery({ ...base, body, keyId: "k2", secret: keys.k2 });
  expect(await verifyDelivery({ body, headers, keys, now: base.now })).toEqual({ ok: true, eventId: base.eventId });
});
test("one-byte body change is rejected", async () => {
  const headers = await signDelivery({ ...base, body, keyId: "k2", secret: keys.k2 });
  expect((await verifyDelivery({ body: body.replace("2}", "3}"), headers, keys, now: base.now })).ok).toBe(false);
});
test("unknown key id is rejected", async () => {
  const headers = await signDelivery({ ...base, body, keyId: "k9", secret: "x" });
  expect(await verifyDelivery({ body, headers, keys, now: base.now })).toEqual({ ok: false, reason: "unknown_key" });
});
test("timestamp 301 seconds old is rejected, 300 accepted", async () => {
  const headers = await signDelivery({ ...base, body, keyId: "k1", secret: keys.k1 });
  expect(await verifyDelivery({ body, headers, keys, now: base.now + 301_000 })).toEqual({ ok: false, reason: "expired" });
  expect((await verifyDelivery({ body, headers, keys, now: base.now + 300_000 })).ok).toBe(true);
});
test("replayed event id is rejected", async () => {
  const seen = new Map();
  const headers = await signDelivery({ ...base, body, keyId: "k2", secret: keys.k2 });
  expect((await verifyDelivery({ body, headers, keys, seen, now: base.now })).ok).toBe(true);
  expect(await verifyDelivery({ body, headers, keys, seen, now: base.now })).toEqual({ ok: false, reason: "replayed" });
});
test("rotation: old key verifies during overlap and fails after removal", async () => {
  const headers = await signDelivery({ ...base, body, keyId: "k1", secret: keys.k1 });
  expect((await verifyDelivery({ body, headers, keys, now: base.now })).ok).toBe(true);
  expect(await verifyDelivery({ body, headers, keys: { k2: keys.k2 }, now: base.now })).toEqual({ ok: false, reason: "unknown_key" });
});
test("wrong secret under a known key id fails signature check", async () => {
  const headers = await signDelivery({ ...base, body, keyId: "k2", secret: "attacker" });
  expect(await verifyDelivery({ body, headers, keys, now: base.now })).toEqual({ ok: false, reason: "signature" });
});
