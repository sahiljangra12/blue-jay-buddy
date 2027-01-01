// The Netlify helper, run in Node with in-memory storage. Run: node --experimental-strip-types --test tests/*.test.mjs
import { test, mock } from "node:test";
import assert from "node:assert/strict";

const mem = new Map(), sent = [];
mock.module("@netlify/blobs", { namedExports: { getStore: () => ({
  get: async k => mem.has(k) ? JSON.parse(mem.get(k)) : null, set: async (k, v) => { mem.set(k, v); }, setJSON: async (k, v) => { mem.set(k, JSON.stringify(v)); },
  delete: async k => { mem.delete(k); }, list: async () => ({ blobs: [...mem.keys()].map(key => ({ key })) }) }) } });
mock.module("web-push", { defaultExport: { setVapidDetails() {}, sendNotification: async s => { sent.push(s.endpoint); } } });
globalThis.Netlify = { env: { get: k => k.startsWith("VAPID") ? "x" : undefined } };
const push = (await import("../netlify/functions/push.mts")).default, check = (await import("../netlify/functions/push-check.mts")).default;
const { cors } = await import("../netlify/lib/cors.mts"), { isPushEndpoint } = await import("../netlify/lib/push-endpoint.mts");
const req = (body, origin = "https://sustainability.sahillab.com") => new Request("https://x/api/push", { method: "POST", headers: { origin }, body: JSON.stringify(body) });
const sub = endpoint => ({ subscription: { endpoint, keys: { p256dh: "k", auth: "a" } }, items: [{ id: "1", title: "Homework", due: new Date(Date.now() + 36e5).toISOString() }] });
const FCM = "https://fcm.googleapis.com/fcm/send/abc";

test("the live app may call the helper, strangers may not", () => {
  for (const o of ["https://sustainability.sahillab.com", "https://sahillab.com", "https://sahiljangra12.github.io"]) assert.equal(cors(req({}, o))["access-control-allow-origin"], o);
  for (const o of ["https://evil.example", "https://sustainability.sahillab.com.evil.example", "http://sustainability.sahillab.com"]) assert.deepEqual(cors(req({}, o)), {});
});
test("only browser push services are accepted", () => {
  for (const u of [FCM, "https://updates.push.services.mozilla.com/wpush/v2/x", "https://web.push.apple.com/x", "https://wns2-by3p.notify.windows.com/w/?token=x"]) assert.ok(isPushEndpoint(u), u);
  for (const u of ["http://fcm.googleapis.com/x", "https://evil.example/x", "https://fcm.googleapis.com.evil.example/", "https://fcm.googleapis.com:8443/x", "https://u:p@fcm.googleapis.com/x", "https://127.0.0.1/", "https://notify.windows.com.evil.example/", "", null, {}, "https://fcm.googleapis.com/" + "x".repeat(3000)]) assert.ok(!isPushEndpoint(u), String(u).slice(0, 60));
});
test("a reminder is saved and sent once", async () => {
  mem.clear(); sent.length = 0;
  const r = await push(req(sub(FCM))); assert.equal(r.status, 200); assert.equal((await r.json()).reminders, 1);
  assert.equal(r.headers.get("access-control-allow-origin"), "https://sustainability.sahillab.com");
  await check(); await check(); assert.deepEqual(sent, [FCM]);
});
test("another address is refused, and one saved earlier is never called", async () => {
  mem.clear(); sent.length = 0;
  assert.equal((await push(req(sub("https://evil.example/hook")))).status, 400); assert.equal(mem.size, 0);
  mem.set("old", JSON.stringify({ sub: { endpoint: "https://evil.example/hook" }, items: [{ id: "1", title: "t", due: Date.now() + 36e5 }] }));
  await check(); assert.equal(sent.length, 0); assert.equal(mem.size, 0);
});
