import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { FEEDS_HTML_KEY, FEEDS_KV_KEY, loadFeeds, prepareAggregate, renderFeedsPage } from "../functions/_feeds.js";
import { renderHome } from "../functions/_home.js";
import { buildDraft } from "../functions/_newsletter.js";

const catalog = JSON.parse(readFileSync(new URL("../data/feeds.json", import.meta.url)));
const bundle = readFileSync(new URL("../workers/feeds-refresh/worker.bundle.js", import.meta.url));

// Exercise the committed bundle, including KV writes and HTML caching.
// The simulated refresh has no network or newsletter credentials.
test("the bundled refresh requests each showcase once and publishes only vetted forum links", async t => {
  const { runRefresh } = await import("data:text/javascript;base64," + bundle.toString("base64"));
  const article = "https://www.home-assistant.io/blog/a-new-device/";
  const photo = "https://www.home-assistant.io/images/device.jpg";
  const kv = new Map([["feeds:images", JSON.stringify({
    [article]: { image: "https://example.org/user_avatar/a.png", at: Date.now() },
  })]]);
  const env = { SUBSCRIBERS: {
    async get(key, type) {
      const raw = kv.get(key) ?? null;
      return type === "json" ? JSON.parse(raw) : raw;
    },
    async put(key, value) { kv.set(key, value); },
  } };
  const channel = catalog.feeds.find(feed => feed.medium === "youtube");
  const calls = [];
  const listings = new Map(catalog.feeds.filter(f => f.intake === "discourse").map(f =>
    [f.site_url + "/l/top.json?period=monthly", Number(f.site_url.split("/").at(-1))]));
  assert.equal(listings.size, 4);
  t.mock.method(globalThis, "setTimeout", fn => setImmediate(fn));
  t.mock.method(globalThis, "fetch", async url => {
    calls.push(url);
    if (url === channel.feed_url) {
      return new Response(`<feed><entry><title>Project tour #Shorts</title>
        <link href="https://youtube.com/shorts/abcdefghijk"/></entry>
        <entry><title>Project tour full</title><link href="https://youtube.com/watch?v=12345678901"/></entry></feed>`);
    }
    if (url === "https://www.home-assistant.io/atom.xml") {
      return new Response(`<feed><entry><title>A new device</title><link href="${article}"/>
        <updated>2026-12-29T15:00:00Z</updated></entry>
        <entry><title>Interview with a maker</title><link href="${article}one"/>
          <media:thumbnail url="https://example.org/show.jpg?w=200"/>
          <updated>2026-10-01T12:00:00Z</updated></entry>
        <entry><title>Summer recap</title><link href="${article}two"/>
          <media:thumbnail url="https://example.org/show.jpg?w=500"/>
          <updated>2026-10-02T12:00:00Z</updated></entry></feed>`);
    }
    if (url === article) return new Response(`<meta property="og:image" content="${photo}">`, {
      headers: { "Content-Type": "text/html" },
    });
    const category_id = listings.get(url);
    if (!category_id) return new Response("<rss><channel></channel></rss>");
    const topic = {
      title: "Showcase project " + category_id, id: 1000 + category_id, slug: "project",
      category_id, like_count: 5, views: 200, pinned: false, created_at: new Date().toISOString(),
      visible: true, archived: false, archetype: "regular",
    };
    return Response.json({ topic_list: { topics: [
      topic, { ...topic, title: "No engagement", id: topic.id + 100, like_count: 0 },
      { ...topic, title: "Mdns-gate support thread", id: topic.id + 200, like_count: 14 },
    ] } });
  });

  await runRefresh(env);
  const expected = catalog.feeds.map(f => f.intake === "discourse"
    ? f.site_url + "/l/top.json?period=monthly" : f.feed_url);
  expected.push(article);
  assert.deepEqual(calls.slice().sort(), expected.sort());
  const { aggregate, html } = await loadFeeds(env, catalog);
  assert.ok(kv.has(FEEDS_KV_KEY));
  assert.ok(html && html === kv.get(FEEDS_HTML_KEY));
  assert.equal(aggregate.imagesFiltered, true);
  const storedChannel = aggregate.feeds.find(feed => feed.feed_url === channel.feed_url);
  assert.equal(storedChannel.medium, "youtube");
  assert.deepEqual(storedChannel.items.map(item => item.title), ["Project tour full"]);
  assert.equal(storedChannel.items[0].video, true);
  assert.deepEqual(aggregate.page.videos.map(item => item.title), ["Project tour full"]);
  assert.doesNotMatch(html, /Project tour #Shorts/);
  assert.equal(aggregate.page.videos[0].source, channel.name);
  assert.match(html, /id="videos"[\s\S]*i\.ytimg\.com[\s\S]*Project tour/);
  assert.doesNotMatch(renderHome(aggregate), /Project tour/);
  assert.doesNotMatch(JSON.stringify(aggregate), /No engagement|Mdns-gate|show\.jpg/);
  assert.match(html, /Summer recap/);
  assert.doesNotMatch(html, /show\.jpg|class="ph"/);
  for (const page of [html, renderHome(aggregate)]) {
    assert.ok(page.includes(photo), "a cached avatar should be replaced by the article photo");
    const forums = page.match(/<details[^>]*><summary>From the forums[\s\S]*?<\/details>/)?.[0];
    assert.ok(forums);
    assert.equal(forums.match(/Showcase project/g)?.length, 4);
    assert.doesNotMatch(page.replace(forums, ""), /Showcase project|No engagement/);
  }
  const draft = buildDraft(aggregate, new Date("2026-12-30T12:00:00Z"));
  assert.deepEqual(draft.stories.map(s => s.url), [article, article + "two", article + "one", "https://youtube.com/watch?v=12345678901"]);
  assert.doesNotMatch(JSON.stringify(draft), /show\.jpg/);
  assert.equal(calls.length, expected.length);
});

test("official announcements keep their priority even in old raw KV snapshots", () => {
  const feeds = catalog.feeds.filter(f => /announcements/i.test(f.name) && f.feed_url.startsWith("https://forum."))
    .map(f => ({ ...f, items: [f.priority === "low"
      ? { title: "Proxmox VE update", url: "https://forum.proxmox.com/threads/ve.123/" }
      : { title: "OpenWrt stable update", url: "https://forum.openwrt.org/t/stable/123" }] }));
  assert.equal(feeds.length, 2);
  for (const snapshot of [{ feeds }, prepareAggregate({ feeds })]) {
    for (const page of [renderHome(snapshot), renderFeedsPage(catalog, snapshot)]) {
      assert.match(page, /OpenWrt stable update[\s\S]*<details[^>]*><summary>Release notes &amp; industry[\s\S]*Proxmox VE update/);
      assert.doesNotMatch(page, /From the forums/);
    }
  }
});
