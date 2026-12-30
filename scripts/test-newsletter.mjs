import assert from "node:assert/strict";
import { randomUUID, webcrypto } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { buildDraft, sendDraft } from "../functions/_newsletter.js";
import { onRequest as api } from "../functions/api/newsletter-draft.js";
import { onRequest as admin } from "../functions/admin/_middleware.js";
import { onRequestGet as dashboard } from "../functions/admin/index.js";
import { TOPIC_GROUPS } from "../functions/feed-topics.js";

globalThis.crypto ??= webcrypto;
const now = new Date("2026-12-30T11:01:00Z");
const origin = "https://example.test";
const marker = "newsletter:sent:2026-12-30";
const item = (title, props = {}) => ({
  title, source: title + " source", date: now.toISOString(),
  url: origin + "/" + encodeURIComponent(title), image: origin + "/photo.jpg", ...props,
});
const aggregate = {
  refreshedAt: now.toISOString(),
  feeds: [{ name: "<low>", priority: "low", ok: false, error: "<error>" }, { name: "good", ok: true }],
  page: {
    groups: TOPIC_GROUPS.map(({ id }) => ({
      id, items: [1, 2, 3, 4, 5, 6].map(n => item(id + n)),
    })).reverse(),
    shelf: [item("shelved")],
  },
};

function fixture(t) {
  const data = new Map([["feeds:aggregate", JSON.stringify(aggregate)]]);
  const env = {
    ADMIN_PASSWORD: randomUUID(), NEWSLETTER_KEY: randomUUID(), IMPROVMX_API_KEY: randomUUID(),
    NEWSLETTER_DRAFT_TO: [randomUUID(), "example.test"].join("@"),
    SUBSCRIBERS: {
      async get(key, type) {
        const raw = data.get(key) ?? null;
        return type === "json" ? JSON.parse(raw) : raw;
      },
      async put(key, value) { data.set(key, value); },
    },
  };
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push({ url, options, body: JSON.parse(options.body) });
    return new Response(null, { status: 202 });
  });
  return { env, calls, data };
}

test("HTML and text filter unsafe stories, deduplicate, and follow topic order", () => {
  const feed = structuredClone(aggregate);
  feed.page.groups.find(g => g.id === "home-assistant").items.unshift(
    item("Zigbee bridge"), item("Z‑Wave bridge"), item("Z Wave"), item("ZWave"),
    item("sidelined", { source: "<low>" }), item("bad", { url: "javascript:alert(1)" }),
    item('<script>"&', { source: "<source>", excerpt: "<em>unsafe</em>", url: origin + '/?a=1&b="x"' }),
    item("insecure", { image: "http://example.test/image" })
  );
  const { html, text, subject } = buildDraft(feed, now);
  assert.equal(subject, "HA News draft for Wed Dec 30");
  assert.match(html, /&lt;script&gt;&quot;&amp;/);
  assert.match(html, /&lt;source&gt;/);
  assert.match(html, /&lt;em&gt;unsafe&lt;\/em&gt;/);
  assert.match(html, /a=1&amp;b=%22x%22/);
  assert.doesNotMatch(html, /<script>|<source>|<em>|src="http:/);
  assert.match(html, /src="https:/);
  assert.doesNotMatch(text + html, /javascript:|Zigbee|Wave|sidelined|shelved/);
  assert.equal((text.match(/^home-assistant1$/gm) || []).length, 1);
  assert.match(text, /Top stories.*Home Assistant.*Matter & Thread.*Networking & Wi-Fi.*Cameras & Security.*Energy & Power.*DIY & Sensors.*Buying advice/s);
  for (const part of [text, html]) assert.match(part, /DRAFT for Adam.*not sent to subscribers/);
  const sparse = buildDraft({ page: { groups: [{ id: "diy", items: [
    item("HTTP", { image: "http://example.test/image" }), item("data", { image: "data:image/png,x" }),
  ] }] } }, now);
  assert.doesNotMatch(sparse.html, /<img/);
});

test("recent stories lead, with at most three picks per source across sections", () => {
  const items = [
    item("old", { date: "2026-01-01" }),
    ...[1, 2, 3, 4, 5].map(n => item("story" + n, { source: "common" })),
    item("second"), item("third"), item("fourth"),
  ];
  const { text } = buildDraft({ page: { groups: [{ id: "energy", items }] } }, now);
  assert.match(text, /Top stories\n\nstory1/);
  assert.doesNotMatch(text, /^old$/m);
  assert.equal(text.match(/^common$/gm).length, 3);
  assert.equal(text.split("Energy & Power")[0].match(/^https:/gm).length, 4);
});

test("scheduled gates, daily marker, last-send fallback and local midnight", async t => {
  const { env, calls, data } = fixture(t);
  const run = (date = now) => sendDraft(env, "scheduled", date);
  data.set("newsletter:settings", JSON.stringify({ enabled: false, sendHourLocal: 7 }));
  assert.equal((await run()).reason, "disabled");
  data.delete("newsletter:settings");
  assert.equal((await run(new Date("2026-12-30T10:59Z"))).reason, "wrong-hour");
  assert.equal(calls.length, 0);
  assert.equal((await run()).sent, true);
  assert.ok(data.has(marker));
  assert.equal((await run()).reason, "already-sent");
  data.delete(marker);
  assert.equal((await run()).reason, "already-sent");
  assert.equal(calls.length, 1);
  data.set("newsletter:settings", JSON.stringify({ enabled: true, sendHourLocal: 23 }));
  assert.equal((await run(new Date("2026-12-31T03:00Z"))).reason, "already-sent");
  data.set("newsletter:settings", JSON.stringify({ enabled: true, sendHourLocal: 0 }));
  assert.equal((await run(new Date("2026-12-31T04:00Z"))).sent, true);
});

test("provider failure is recorded without marking sent or leaking details, then retry succeeds", async t => {
  const { env, data } = fixture(t);
  fetch.mock.mockImplementationOnce(async () => new Response(env.NEWSLETTER_DRAFT_TO, { status: 503 }));
  assert.equal((await sendDraft(env, "scheduled", now)).sent, false);
  assert.ok(!data.has(marker));
  const last = JSON.parse(data.get("newsletter:last"));
  assert.equal(last.status, 503);
  assert.equal(last.ok, false);
  assert.equal(last.mode, "scheduled");
  assert.ok(!JSON.stringify([...data]).includes(env.NEWSLETTER_DRAFT_TO));
  assert.ok((await sendDraft(env, "scheduled", now)).sent);
});

test("API requires a configured key, preview never sends, manual ignores request recipient and schedule", async t => {
  const { env, calls, data } = fixture(t);
  const headers = { "x-newsletter-key": env.NEWSLETTER_KEY };
  const call = (headers, mode) => api({ env, request: new Request(origin + "/api/newsletter-draft?preview=1",
    { headers, ...(mode && { method: "POST", body: JSON.stringify({ mode, to: randomUUID() }) }) }) });
  assert.equal((await call({}, "manual")).status, 403);
  assert.equal((await call({ "x-newsletter-key": randomUUID() }, "manual")).status, 403);
  const preview = await call({ Authorization: "Bearer " + env.NEWSLETTER_KEY });
  assert.match(await preview.text(), /Top stories/);
  assert.equal((await call(headers, "other")).status, 400);
  data.set("newsletter:settings", JSON.stringify({ enabled: false, sendHourLocal: 1 }));
  assert.deepEqual(await (await call(headers, "scheduled")).json(), { sent: false, reason: "disabled" });
  assert.equal(calls.length, 0);
  assert.ok((await (await call(headers, "manual")).json()).sent);
  assert.equal(calls[0].body.to, env.NEWSLETTER_DRAFT_TO);
  assert.equal(calls[0].url, "https://api.improvmx.com/v4/domains/hanews.org/emails/outbound");
  assert.equal(calls[0].options.headers.Authorization, "Basic " + btoa("api:" + env.IMPROVMX_API_KEY));
  assert.ok(!JSON.stringify([...data]).includes(env.NEWSLETTER_DRAFT_TO));
  delete env.NEWSLETTER_DRAFT_TO;
  assert.equal((await call(headers, "manual")).status, 502);
  delete env.NEWSLETTER_KEY;
  assert.equal((await call(headers, "manual")).status, 403);
  assert.equal(calls.length, 1);
});

test("admin cookie, Origin, settings validation, dashboard, preview and send", async t => {
  const { env, calls, data } = fixture(t);
  let cookie = "";
  function route(path, fields, source = origin) {
    const request = new Request(origin + "/admin" + path, {
      headers: { cookie, Origin: source },
      ...(fields && { method: "POST", body: new URLSearchParams(fields) }),
    });
    return admin({ env, request, next: () => dashboard({ env, request }) });
  }
  assert.equal((await route("/newsletter/send", {})).status, 401);
  assert.doesNotMatch(await (await route("/newsletter/preview")).text(), /Top stories/);
  const login = await route("/login", { password: env.ADMIN_PASSWORD });
  cookie = login.headers.get("set-cookie").split(";")[0];
  assert.equal((await route("/newsletter/send", {}, "https://other.test")).status, 403);
  for (const sendHourLocal of ["", "-1", "24", "1.5", "x"]) {
    const result = await route("/newsletter/settings", { sendHourLocal });
    assert.match(result.headers.get("Location"), /invalid/);
  }
  assert.ok(!data.has("newsletter:settings"));
  for (const enabled of [true, false]) {
    const result = await route("/newsletter/settings", { sendHourLocal: "23", ...(enabled && { enabled: "on" }) });
    assert.equal(result.status, 303);
    assert.deepEqual(JSON.parse(data.get("newsletter:settings")), { enabled, sendHourLocal: 23 });
  }
  const html = await (await route("?newsletter=saved")).text();
  assert.match(html, /Schedule saved/);
  assert.match(html, /1 OK · 1 failed/);
  assert.match(html, /&lt;low&gt; — &lt;error&gt;/);
  assert.ok(!html.includes(env.NEWSLETTER_KEY));
  assert.match(await (await route("/newsletter/preview")).text(), /Top stories/);
  assert.equal(calls.length, 0);
  assert.equal((await route("/newsletter/send", {})).status, 303);
  assert.equal(calls[0].body.to, env.NEWSLETTER_DRAFT_TO);
});

test("bundled cron checks drafts even if refresh fails and skips when unconfigured", async t => {
  // Skip the feed catalog's host throttling while all requests are mocked.
  t.mock.method(globalThis, "setTimeout", fn => setImmediate(fn));
  const bundle = readFileSync(new URL("../workers/feeds-refresh/worker.bundle.js", import.meta.url));
  const { default: worker } = await import("data:text/javascript;base64," + bundle.toString("base64"));
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url !== "https://hanews.org/api/newsletter-draft") throw new Error("offline");
    calls.push(options);
    return Response.json({ sent: false });
  });
  const env = { NEWSLETTER_KEY: randomUUID() };
  await assert.rejects(worker.scheduled({}, env), /KV is not bound/);
  await assert.rejects(worker.scheduled({}, {}), /KV is not bound/);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].headers["x-newsletter-key"], env.NEWSLETTER_KEY);
  assert.deepEqual(JSON.parse(calls[0].body), { mode: "scheduled" });
});
