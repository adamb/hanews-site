import assert from "node:assert/strict";
import { randomUUID, webcrypto } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { featured } from "../data/guides.mjs";
import { buildDraft, newsletterState, previewDraft, sendDraft } from "../functions/_newsletter.js";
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

// Node 18's mock timers cannot freeze Date. Keep explicit dates working.
function freezeDate(t) {
  const RealDate = Date;
  globalThis.Date = class extends RealDate {
    constructor(...args) { super(...(args.length ? args : [now.getTime()])); }
    static now() { return now.getTime(); }
  };
  t.after(() => { globalThis.Date = RealDate; });
}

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
    item('<script>"&', { source: "<source>", image: origin + "/unique.jpg", excerpt: "<em>unsafe</em>", url: origin + '/?a=1&b="x"' }),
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
  assert.ok(!data.has("newsletter:history"));
  assert.ok((await sendDraft(env, "scheduled", new Date("2026-12-30T12:01Z"))).sent);
  assert.equal((await sendDraft(env, "scheduled", new Date("2026-12-30T13:01Z"))).reason, "already-sent");
});

test("API requires a configured key, preview never sends, manual ignores request recipient and schedule", async t => {
  freezeDate(t);
  const { env, calls, data } = fixture(t);
  const headers = { "x-newsletter-key": env.NEWSLETTER_KEY };
  env.NEWSLETTER_KEY = " " + env.NEWSLETTER_KEY + " ";
  const call = (headers, mode) => api({ env, request: new Request(origin + "/api/newsletter-draft?preview=1",
    { headers, ...(mode && { method: "POST", body: JSON.stringify({ mode, to: randomUUID() }) }) }) });
  assert.equal((await call({}, "manual")).status, 403);
  assert.equal((await call({ "x-newsletter-key": randomUUID() }, "manual")).status, 403);
  const preview = await call({ Authorization: "Bearer " + env.NEWSLETTER_KEY.trim() });
  assert.equal(preview.headers.get("X-Robots-Tag"), "noindex, nofollow");
  assert.equal(preview.headers.get("X-Content-Type-Options"), "nosniff");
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
  assert.equal((await call(headers, "manual")).status, 503);
  delete env.SUBSCRIBERS;
  const unavailable = await call(headers, "manual");
  assert.equal(unavailable.status, 503);
  assert.equal(unavailable.headers.get("Cache-Control"), "no-store");
  assert.equal((await unavailable.json()).reason, "kv-unavailable");
  delete env.NEWSLETTER_KEY;
  assert.equal((await call(headers, "manual")).status, 403);
  assert.equal(calls.length, 1);
});

test("admin cookie, Origin, settings validation, dashboard, preview and send", async t => {
  freezeDate(t);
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
  assert.doesNotMatch(await (await route("/newsletter/preview?edition=weekly")).text(), /Best of the week/);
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
  data.set("newsletter:settings", "{");
  data.set("newsletter:last", "{");
  const html = await (await route("?newsletter=saved")).text();
  assert.match(html, /value="7" selected/);
  assert.match(html, /Last sent/);
  assert.match(html, /Sending now counts/);
  assert.match(html, /Schedule saved/);
  assert.match(html, /Sunday: weekly roundup/);
  assert.ok(html.includes('href="/admin/newsletter/preview?edition=weekly"'));
  const beforeWeekly = [...data];
  const weekly = await route("/newsletter/preview?edition=weekly");
  assert.equal(weekly.status, 200);
  assert.match(await weekly.text(), /Best of the week/);
  assert.deepEqual([...data], beforeWeekly);
  assert.match(html, /1 OK · 1 failed/);
  assert.match(html, /&lt;low&gt; — &lt;error&gt;/);
  assert.ok(!html.includes(env.NEWSLETTER_KEY));
  assert.match(await (await route("/newsletter/preview")).text(), /Top stories/);
  assert.equal(calls.length, 0);
  assert.equal((await route("/newsletter/send", {})).status, 303);
  assert.equal(calls[0].body.to, env.NEWSLETTER_DRAFT_TO);
  data.set("feeds:aggregate", JSON.stringify({ feeds: [null, { ok: true }] }));
  assert.match(await (await route("")).text(), /1 OK · 0 failed/);
  data.set("feeds:aggregate", JSON.stringify({ feeds: {} }));
  assert.match(await (await route("")).text(), /0 OK · 0 failed/);
  delete env.SUBSCRIBERS;
  const missing = await route("/newsletter/preview");
  assert.equal(missing.status, 503);
  assert.match(await missing.text(), /storage is not connected/);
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
    return calls.length === 1 ? Response.json({ sent: false, reason: "disabled" })
      : new Response("<html>unavailable</html>", { status: 503 });
  });
  const logs = [];
  t.mock.method(console, "log", message => logs.push(message));
  const env = { NEWSLETTER_KEY: " " + randomUUID() + " " };
  await assert.rejects(worker.scheduled({}, env), /KV is not bound/);
  await assert.rejects(worker.scheduled({}, env), /KV is not bound/);
  await assert.rejects(worker.scheduled({}, {}), /KV is not bound/);
  assert.equal(calls.length, 2);
  assert.match(logs.join(" "), /status=200 sent=false reason=disabled/);
  assert.match(logs.join(" "), /status=503/);
  assert.ok(!logs.join(" ").includes(env.NEWSLETTER_KEY.trim()));
  assert.equal(calls[0].redirect, "manual");
  assert.ok(calls[0].signal instanceof AbortSignal);
  assert.equal(calls[0].headers["x-newsletter-key"], env.NEWSLETTER_KEY.trim());
  assert.deepEqual(JSON.parse(calls[0].body), { mode: "scheduled" });
});

test("manual delivery counts today, survives a later failed attempt and trims secrets", async t => {
  const { env, data, calls } = fixture(t);
  const recipient = env.NEWSLETTER_DRAFT_TO;
  const apiKey = env.IMPROVMX_API_KEY;
  env.NEWSLETTER_DRAFT_TO = " " + recipient + " ";
  env.IMPROVMX_API_KEY = " " + apiKey + " ";
  let canceled = false;
  fetch.mock.mockImplementationOnce(async () => new Response(new ReadableStream({
    cancel() { canceled = true; },
  })));
  assert.ok((await sendDraft(env, "manual", now)).sent);
  assert.ok(canceled);
  assert.ok((await sendDraft(env, "manual", now)).sent);
  const success = data.get("newsletter:lastOk");
  assert.equal(JSON.parse(success).status, 202);
  assert.equal(calls[0].body.to, recipient);
  assert.equal(calls[0].options.headers.Authorization, "Basic " + btoa("api:" + apiKey));
  assert.equal(calls[0].options.redirect, "manual");
  assert.ok(calls[0].options.signal instanceof AbortSignal);
  assert.ok(!("urls" in calls[0].body));
  fetch.mock.mockImplementationOnce(async () => { throw new Error("timeout"); });
  assert.equal((await sendDraft(env, "manual", now)).sent, false);
  assert.equal(data.get("newsletter:lastOk"), success);
  assert.equal(JSON.parse(data.get("newsletter:last")).ok, false);
  data.delete(marker);
  assert.equal((await sendDraft(env, "scheduled", now)).reason, "already-sent");
});

test("normalized URLs and titles deduplicate across sources without losing query values", () => {
  const draft = sampleDraft([
    item("Sensor – Setup!", { url: origin + "/watch/?v=1&utm_source=site#top" }),
    item("SENSOR   setup", { url: origin + "/cross-post" }),
    item("Different headline", { url: origin + "/watch?UTM_campaign=weekly&v=1" }),
    item("Second video", { url: origin + "/watch?v=2" }),
  ]);
  assert.deepEqual(draft.urls, [origin + "/watch?v=1", origin + "/watch?v=2"]);
  assert.doesNotMatch(draft.text, /cross-post|Different headline/);
});

test("legacy same-day URLs survive migration and recover titles in read-only previews", async t => {
  const { env, data, calls } = fixture(t);
  const key = "newsletter:history";
  const day = "2026-12-30";
  const legacy = JSON.stringify({ [day]: [origin + "/old/?utm_medium=email#top", origin + "/missing"] });
  data.set(key, legacy);
  const feed = items => data.set("feeds:aggregate", JSON.stringify({ page: { groups: [{ id: "energy", items }] } }));
  feed([item("Old story", { url: origin + "/old" }), item("OLD Story!", { url: origin + "/mirror" }), item("Fresh")]);
  const put = t.mock.method(env.SUBSCRIBERS, "put");
  const preview = await previewDraft(env, now);
  assert.equal(preview.status, 200);
  const html = await preview.text();
  assert.match(html, /Fresh/);
  assert.doesNotMatch(html, /old story|mirror/i);
  assert.equal(put.mock.callCount(), 0);
  assert.equal(calls.length, 0);
  assert.ok((await sendDraft(env, "manual", now)).sent);
  const entries = JSON.parse(data.get(key))[day];
  assert.deepEqual(entries.map(e => e.url).sort(), [origin + "/Fresh", origin + "/missing", origin + "/old"]);
  assert.equal(entries.find(e => e.url.endsWith("/old")).title, "Old story");
  assert.equal(put.mock.calls.find(c => c.arguments[0] === key).arguments[2].expirationTtl, 15 * 86400);
  feed([item("Old story"), item("Renamed", { url: origin + "/missing/" }),
    item("FRESH!", { url: origin + "/other" }), item("New title", { url: origin + "/Fresh/?utm_id=1" })]);
  assert.match(await (await previewDraft(env, now)).text(), /quiet day/);
  assert.ok((await sendDraft(env, "manual", now)).sent);
  for (const part of [calls[1].body.text, calls[1].body.html]) {
    assert.match(part, /quiet day.*no new stories/);
    assert.match(part, /From our guides/);
    assert.doesNotMatch(part, /Top stories|Energy &|example\.test/);
  }
  assert.equal(JSON.parse(data.get(key))[day].length, 3);
});

test("bounded history prioritizes recent sends and caps long titles", async t => {
  const { env, data } = fixture(t);
  const key = "newsletter:history";
  const old = Array.from({ length: 1100 }, (_, i) => origin + "/" + i + "/" + "x".repeat(2000));
  data.set(key, JSON.stringify({ "2026-12-29": old }));
  const items = Array.from({ length: 6 }, (_, i) => item(
    i ? "Meter project " + i : "a".repeat(400),
    {
      url: origin + "/latest-" + i, image: origin + "/images/" + "a".repeat(180) + ".jpg",
      source: "DIY journal " + i, excerpt: "Useful detail. ".repeat(16),
    },
  ));
  data.set("feeds:aggregate", JSON.stringify({ page: { groups: [{ id: "energy", items }] } }));
  assert.ok((await sendDraft(env, "manual", now)).sent);
  const history = JSON.parse(data.get(key));
  assert.ok(Buffer.byteLength(data.get(key)) <= 2 * 1024 * 1024);
  assert.deepEqual(history["2026-12-30"].map(entry => entry.url), items.map(entry => entry.url));
  assert.equal(history["2026-12-30"][0].title.length, 256);
  assert.ok(history["2026-12-29"].length > 1000);
  assert.doesNotMatch(await (await previewDraft(env, now)).text(), /latest/);
});

test("scheduled drafts exclude the past 14 local days without filling empty sections", async t => {
  const { env, data, calls } = fixture(t);
  const items = Array.from({ length: 8 }, (_, i) => item("pick" + i));
  data.set("feeds:aggregate", JSON.stringify({ page: { groups: [{ id: "energy", items }] } }));
  const send = async offset => {
    const date = new Date(now.getTime() + offset * 86400000);
    assert.ok((await sendDraft(env, "scheduled", date)).sent);
    return calls.at(-1).body;
  };
  assert.match((await send(0)).text, /Top stories\n\npick0/);
  const next = await send(1);
  for (const part of [next.text, next.html]) {
    assert.match(part, /quiet day/);
    assert.match(part, /pick6.*pick7/s);
    assert.doesNotMatch(part, /pick[0-5]|Energy &/);
  }
  assert.doesNotMatch((await send(14)).text, /Top stories|pick/);
  assert.match((await send(15)).text, /Top stories\n\npick0/);
  assert.ok(!JSON.parse(data.get("newsletter:history"))["2026-12-30"]);
});

test("missing or unreadable feeds return 503 and leave scheduled delivery retryable", async t => {
  freezeDate(t);
  const { env, data, calls } = fixture(t);
  const request = () => api({ env, request: new Request(origin + "/api/newsletter-draft", {
    method: "POST", headers: { "x-newsletter-key": env.NEWSLETTER_KEY },
    body: JSON.stringify({ mode: "scheduled" }),
  }) });
  for (const raw of [null, "{", "{}"]) {
    data.set("feeds:aggregate", raw);
    const response = await request();
    assert.equal(response.status, 503);
    assert.equal((await response.json()).reason, "no-stories");
    assert.equal((await previewDraft(env, now)).status, 503);
    assert.equal((await newsletterState(env.SUBSCRIBERS, now)).sentToday, false);
    assert.ok(!data.has("newsletter:history"));
  }
  assert.equal(calls.length, 0);
  data.set("feeds:aggregate", JSON.stringify(aggregate));
  assert.ok((await sendDraft(env, "scheduled", new Date("2026-12-30T12:01Z"))).sent);
  assert.equal(calls.length, 1);
});

test("empty feeds yield a successful quiet draft through the API", async t => {
  freezeDate(t);
  const { env, data, calls } = fixture(t);
  data.set("feeds:aggregate", JSON.stringify({ page: { groups: [] } }));
  const response = await api({ env, request: new Request(origin + "/api/newsletter-draft", {
    method: "POST", headers: { "x-newsletter-key": env.NEWSLETTER_KEY },
    body: JSON.stringify({ mode: "manual" }),
  }) });
  assert.equal(response.status, 200);
  assert.ok((await response.json()).sent);
  assert.match(calls[0].body.html, /quiet day/);
  assert.match(calls[0].body.text, /quiet day/);
  assert.deepEqual(JSON.parse(data.get("newsletter:history")), {});
});

const sunday = new Date("2027-01-03T11:00:00Z");

test("Sunday can use history alone, with daily leads, cleaned excerpts and balanced days", async t => {
  const { env, data, calls } = fixture(t);
  const days = ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"];
  data.delete("feeds:aggregate");
  assert.equal((await sendDraft(env, "scheduled", sunday)).reason, "no-stories");
  for (const day of days) {
    const items = Array.from({ length: 6 }, (_, i) => item(day + " project " + (5 - i), {
      date: day + "T10:00Z", excerpt: "Useful instructions https://example.test/ad " + "detail ".repeat(50),
    }));
    data.set("feeds:aggregate", JSON.stringify({ page: { groups: [{ id: "energy", items }] } }));
    assert.ok((await sendDraft(env, "scheduled", new Date(day + "T11:00Z"))).sent);
    const entries = JSON.parse(data.get("newsletter:history"))[day];
    assert.equal(entries.filter(entry => entry.top).length, 4);
    assert.match(entries[0].excerpt, /^Useful instructions detail/);
    assert.ok(entries[0].excerpt.length <= 240);
  }
  data.delete("feeds:aggregate");
  assert.ok((await sendDraft(env, "scheduled", sunday)).sent);
  const weekly = calls.at(-1).body;
  const headlines = weekly.text.split("\n").filter(line => / project \d$/.test(line));
  for (const day of days) assert.equal(headlines.filter(line => line.startsWith(day)).length, 2);
  assert.doesNotMatch(weekly.text, /project [01]|example.test\/ad/);
  for (const part of [weekly.text, weekly.html]) assert.match(part, /Useful instructions detail/);
});

test("Sunday follows Puerto Rico midnight and includes only the completed local week", () => {
  const items = [
    item("Too early", { date: "2026-12-27T03:59:59Z" }),
    item("First minute", { date: "2026-12-27T04:00:00Z" }),
    item("Saturday night", { date: "2027-01-03T03:59:59Z" }),
    item("Sunday morning", { date: "2027-01-03T04:00:00Z" }),
    item("Undated", { date: "" }),
  ];
  const feed = { page: { groups: [{ id: "energy", items }] } };
  assert.match(buildDraft(feed, new Date("2027-01-03T03:59:59Z")).subject, /draft for Sat Jan 2/);
  for (const instant of ["2027-01-03T04:00:00Z", "2027-01-04T03:59:59Z"]) {
    const draft = buildDraft(feed, new Date(instant));
    assert.equal(draft.subject, "HA News best of the week: Dec 27 - Jan 2");
    assert.equal(draft.stories.length, 2);
    for (const part of [draft.text, draft.html]) {
      assert.match(part, /Best of the week/);
      assert.match(part, /First minute/);
      assert.match(part, /Saturday night/);
      assert.doesNotMatch(part, /Too early|Sunday morning|Undated|Top stories/);
    }
  }
  assert.match(buildDraft(feed, new Date("2027-01-04T04:00:00Z")).subject, /draft for Mon Jan 4/);
});

test("weekly picks favor strong stories, span topics and deduplicate across sources", () => {
  const feed = structuredClone(aggregate);
  feed.page.groups.find(g => g.id === "energy").items.push(
    item("How to fix a meter", { url: origin + "/meter?utm_campaign=a" }),
    item("How to fix a meter!", { url: origin + "/mirror" }),
    item("How to fix a different meter", { url: origin + "/meter/#copy" }),
  );
  const draft = buildDraft(feed, sunday);
  assert.equal(draft.stories.length, 12);
  assert.equal(draft.stories.filter(s => s.title.includes("meter")).length, 1);
  assert.equal(new Set(draft.urls).size, 12);
  assert.match(draft.text, /Home Assistant.*Matter & Thread.*Energy & Power/s);
  assert.doesNotMatch(draft.text, /Top stories/);
});

test("Sunday combines archived daily stories, legacy metadata and unsent stories, then Monday excludes all", async t => {
  const { env, data, calls } = fixture(t);
  const key = "newsletter:history";
  const old = item("Original Headline", { source: "Original source", image: origin + "/original.jpg" });
  const daily = item("Thursday pick");
  data.set(key, JSON.stringify({
    "2026-12-30": [old.url + "/?utm_medium=email", origin + "/unresolved"],
    "2026-12-27": [{ ...item("Last roundup"), topic: "energy" }],
  }));
  data.set("feeds:aggregate", JSON.stringify({
    feeds: [{ name: old.source, items: [{ ...old, topic: "energy" }] }],
    page: { groups: [{ id: "networking", items: [daily] }] },
  }));
  assert.ok((await sendDraft(env, "scheduled", new Date("2026-12-31T11:00Z"))).sent);
  const archive = JSON.parse(data.get(key));
  assert.deepEqual(archive["2026-12-30"][0], {
    url: old.url, title: old.title, image: old.image, source: old.source, topic: "energy",
  });
  assert.equal(archive["2026-12-30"][1].url, origin + "/unresolved");
  const unsent = item("How to build a sensor", { date: "2027-01-02T16:00Z" });
  const feed = items => data.set("feeds:aggregate", JSON.stringify({ page: { groups: [{ id: "diy", items }] } }));
  feed([unsent, item("ORIGINAL headline!", { url: origin + "/mirror" }), item("Last roundup")]);
  assert.equal((await sendDraft(env, "scheduled", new Date("2027-01-03T10:59Z"))).reason, "wrong-hour");
  assert.ok((await sendDraft(env, "scheduled", sunday)).sent);
  assert.equal((await sendDraft(env, "scheduled", sunday)).reason, "already-sent");
  const weekly = calls[1].body;
  assert.equal(weekly.to, env.NEWSLETTER_DRAFT_TO);
  assert.equal(weekly.subject, "HA News best of the week: Dec 27 - Jan 2");
  assert.ok(weekly.html.includes(old.image));
  assert.match(weekly.text, /Networking & Wi-Fi.*Thursday pick.*Energy & Power.*Original Headline.*Original source.*DIY & Sensors.*How to build a sensor/s);
  assert.doesNotMatch(weekly.text, /mirror|Last roundup|unresolved/);
  const after = JSON.parse(data.get(key));
  assert.deepEqual(after["2026-12-30"], archive["2026-12-30"]);
  assert.deepEqual(after["2026-12-31"], archive["2026-12-31"]);
  assert.equal(after["2027-01-03"].length, 3);
  assert.match(await (await previewDraft(env, sunday)).text(), /How to build a sensor/);
  assert.deepEqual(JSON.parse(data.get(key)), after);
  feed([old, daily, unsent, item("HOW TO BUILD A SENSOR!"), item("Renamed", { url: unsent.url + "/#copy" }), item("Monday pick")]);
  assert.ok((await sendDraft(env, "scheduled", new Date("2027-01-04T11:00Z"))).sent);
  assert.match(calls[2].body.text, /Monday pick/);
  assert.doesNotMatch(calls[2].body.text.split("From our guides")[0], /Thursday pick|Original Headline|sensor|Renamed/i);
});

test("weekly API previews require auth, never write, and do not change the manual edition", async t => {
  freezeDate(t);
  const { env, data, calls } = fixture(t);
  const url = origin + "/api/newsletter-draft?preview=1&edition=weekly";
  const preview = headers => api({ env, request: new Request(url, { headers }) });
  const put = t.mock.method(env.SUBSCRIBERS, "put");
  assert.equal((await preview({})).status, 403);
  const response = await preview({ "x-newsletter-key": env.NEWSLETTER_KEY });
  assert.equal(response.status, 200);
  assert.match(await response.text(), /Best of the week/);
  assert.equal(put.mock.callCount(), 0);
  assert.equal(calls.length, 0);
  data.set("newsletter:settings", JSON.stringify({ sendHourLocal: 9 }));
  assert.equal((await sendDraft(env, "scheduled", sunday)).reason, "wrong-hour");
  assert.ok((await sendDraft(env, "manual", sunday)).sent);
  assert.match(calls[0].body.subject, /best of the week/);
  assert.equal((await sendDraft(env, "scheduled", new Date("2027-01-03T13:00Z"))).reason, "already-sent");
  assert.ok((await sendDraft(env, "manual", new Date("2027-01-04T11:00Z"))).sent);
  assert.match(calls[1].body.subject, /draft for Mon/);
});

test("lead diversity, future timestamps, rotating guides and email markup", () => {
  const draft = buildDraft(aggregate, now);
  const leads = draft.text.split("\nHome Assistant\n")[0];
  assert.equal(leads.match(/^home-assistant\d$/gm).length, 2);
  assert.equal(leads.match(/^matter-thread\d$/gm).length, 2);
  assert.match(draft.html, /\[if mso\].*width="640"/);
  assert.doesNotMatch(draft.html, /font:/);
  const tomorrow = buildDraft(aggregate, new Date(now.getTime() + 86400000));
  assert.notEqual(draft.text.split("From our guides")[1], tomorrow.text.split("From our guides")[1]);
  const items = [
    item("future", { date: "2027-01-01" }),
    item("old", { date: "2026-12-20" }),
    item("new", { date: "2026-12-21", image: "", excerpt: "😀 ".repeat(140) }),
  ];
  const old = buildDraft({ page: { groups: [{ id: "diy", items }] } }, now);
  assert.match(old.text, /Top stories\n\nnew/);
  assert.doesNotMatch(old.text, /future/);
  assert.match(old.text, /😀…/);
  assert.doesNotMatch(old.text, /[\ud800-\udfff]/u);
  for (const image of ["avatars.githubusercontent.com/u/1", "opengraph.githubassets.com/a",
    "forum.test/user_avatar/a", "forum.test/images/emoji/a", "example.test/a.avif", "example.test/a.webp?v=1"]) {
    const story = item("art", { image: "https://" + image });
    assert.doesNotMatch(buildDraft({ page: { groups: [{ id: "energy", items: [story] }] } }, now).html, /<img/);
  }
});

function sampleDraft(items) {
  return buildDraft({ feeds: [null], page: { groups: [null, { id: "networking", items }] } }, now);
}

test("skip shorts, Zigbee aliases, security stories and industry announcements", () => {
  const excluded = [
    "Repeater #Shorts", "Z2M: Dimmer", "ZHA setup", "Hacked routers", "Router hacks",
    "New vulnerabilities", "Security advisory", "Router exploit", "Stop Using ZeroTier",
    "New distributor", "Partnership with a vendor", "Vendor launches router", "Firmware release",
  ].map(title => item(title));
  const draft = sampleDraft([...excluded, item("Short video", { url: origin + "/shorts/abc" }),
    item("How to install a security camera")]);
  assert.deepEqual(draft.urls, [item("How to install a security camera").url]);
});

test("practical articles outrank generic news and forum posts never fill spare slots", () => {
  const forum = item("Main snapshot status", { source: "OpenWrt Forum" });
  const draft = sampleDraft([forum, item("Routers"), item("Switches"), item("Wireless"),
    item("Ethernet"), item("Networks"), item("How to fix Wi-Fi", {
      image: "", date: "2026-12-29T11:01:00Z",
    })]);
  assert.match(draft.text, /Top stories\n\nHow to fix Wi-Fi/);
  assert.doesNotMatch(draft.text, /snapshot/);
  const fallback = sampleDraft([forum, item("A"), item("B"), item("C"), item("D")]);
  assert.doesNotMatch(fallback.text, /Main snapshot status/);
});

test("omit promo excerpts and generic art while preserving useful prose", () => {
  const draft = sampleDraft([
    item("Review", { excerpt: "Hire Me! https://example.test Post on the Forums!", image: origin + "/ha-logo-banner.jpg" }),
    item("Guide", { excerpt: "Read https://example.test/long-promotional-link", image: origin + "/social-card.png" }),
    item("Tips", { excerpt: "Place the sensor above the door. https://foo.test" }),
  ]);
  assert.doesNotMatch(draft.html + draft.text, /Hire Me|Forums!|long-promotional-link|foo\.test|banner.jpg|social-card/);
  assert.match(draft.html, /Place the sensor above the door\./);
});

test("malformed aggregates and send records are ignored, KV failures propagate", async t => {
  const { env, data } = fixture(t);
  assert.match(buildDraft({ page: { groups: {} } }, now).text, /quiet day/);
  assert.deepEqual(sampleDraft({}).urls, []);
  assert.deepEqual(sampleDraft([null, { title: {} }]).urls, []);
  assert.ok(sampleDraft([null, item("Guide")]));
  for (const record of [{ date: "2026-12-30" }, { time: now.toISOString() }]) {
    data.set("newsletter:lastOk", JSON.stringify({ ok: true, ...record }));
    const state = await newsletterState(env.SUBSCRIBERS, now);
    assert.equal(state.lastOk, null);
    assert.equal(state.sentToday, false);
  }
  await assert.rejects(newsletterState({ async get() { throw new Error("KV offline"); } }, now), /KV offline/);
});

test("daily guide pairs use clean featured catalog links and rotate by Puerto Rico date", () => {
  const catalog = new Set(featured.filter(g => !/zigbee|z-wave/i.test(g.topic)).map(g => "https://hanews.org/" + g.slug));
  const seen = new Set();
  for (let i = 0; i < catalog.size; i++) {
    const date = new Date(now.getTime() + i * 86400000);
    const links = buildDraft(aggregate, date).text.split("From our guides")[1].match(/^https:.*$/gm);
    assert.equal(new Set(links).size, 2);
    for (const link of links) seen.add(link);
  }
  assert.deepEqual(seen, catalog);
});

test("provider failures return JSON and only allowlisted error categories reach KV", async t => {
  const { env, data } = fixture(t);
  const call = () => api({ env, request: new Request(origin + "/api/newsletter-draft", {
    method: "POST", headers: { "x-newsletter-key": env.NEWSLETTER_KEY },
    body: JSON.stringify({ mode: "manual" }),
  }) });
  for (const [name, category] of [["TypeError", "TypeError"], ["TimeoutError", "TimeoutError"],
    [env.NEWSLETTER_DRAFT_TO, "Error"], [null, "HttpError"]]) {
    fetch.mock.mockImplementationOnce(async () => {
      if (!name) return new Response(env.NEWSLETTER_DRAFT_TO, { status: 302 });
      throw Object.assign(new Error(env.NEWSLETTER_DRAFT_TO), { name });
    });
    const response = await call();
    assert.equal(response.status, 424);
    assert.equal(response.headers.get("Cache-Control"), "no-store");
    assert.deepEqual(await response.json(), { sent: false, reason: "provider-failed", status: name ? null : 302 });
    assert.equal(JSON.parse(data.get("newsletter:last")).error, category);
    assert.ok(!JSON.stringify([...data]).includes(env.NEWSLETTER_DRAFT_TO));
    assert.ok(!data.has("newsletter:lastOk"));
  }
  env.SUBSCRIBERS.put = async () => { throw new Error(env.NEWSLETTER_DRAFT_TO); };
  const unknown = await call();
  assert.equal(unknown.status, 500);
  assert.deepEqual(await unknown.json(), { sent: null, reason: "unexpected-error" });
});

test("daily and Sunday picks exclude discussions from both old page groups and daily history", () => {
  const discussion = [
    item("Blueprint project", { source: "Home Assistant Community: Blueprints Exchange", like_count: 20 }),
    item("Divide string and delay or interrupt", { url: "https://community.home-assistant.io/t/123" }),
    item("Router question", { source: "OpenWrt Forum: Hardware Questions" }),
    item("Arduino question", { url: "https://www.thethingsnetwork.org/forum/t/hardware/7" }),
    item("Sensor question", { url: "https://forum.apolloautomation.com/t/help/12" }),
    item("Dashboard post", { url: "https://www.reddit.com/r/homeassistant/comments/abc/" }),
  ];
  const official = item("OpenWrt stable update", {
    source: "OpenWrt release and security announcements", url: "https://forum.openwrt.org/t/stable/5",
  });
  const snapshot = { page: { groups: [{ id: "networking", items: [...discussion, official] }] } };
  const history = { "2026-12-30": discussion.map(entry => ({ ...entry, topic: "networking", top: true })) };
  const sunday = new Date("2027-01-03T12:00:00Z");
  assert.deepEqual(buildDraft(snapshot, now).urls, [official.url]);
  assert.deepEqual(buildDraft(snapshot, sunday).urls, [official.url]);
  assert.deepEqual(buildDraft({}, sunday, new Set(), history).urls, []);
});

test("pre-refresh drafts skip reused artwork while keeping unique article cards", () => {
  const image = origin + "/posts/sensors/og-image.png";
  const items = [item("Episode one"), item("Episode two"), item("Sensors", { image })];
  const draft = buildDraft({ page: { groups: [{ id: "diy", items }] } }, now);
  assert.ok(draft.html.includes(image));
  assert.doesNotMatch(draft.html, /photo\.jpg/);
});
