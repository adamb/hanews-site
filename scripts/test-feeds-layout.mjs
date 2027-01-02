import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { FEEDS_HTML_KEY, loadFeeds, renderFeedsPage } from "../functions/_feeds.js";
import { fallbackFeedsLayout, renderFeedsLayout } from "../functions/_feeds-layout.js";
import { assetRevision, footer, mastheadAssets } from "../functions/_masthead.js";
import { signup, signupAssets } from "../functions/_signup.js";

const catalog = JSON.parse(readFileSync(new URL("../data/feeds.json", import.meta.url)));
const item = {
  title: "Updates <today>", url: "https://example.org/story", source: "Example",
  image: "https://example.org/image.jpg", excerpt: "Home & automation",
  date: "2026-12-29T12:00:00Z",
};
const aggregate = {
  refreshedAt: item.date,
  feeds: [{ name: item.source, category: "Home Assistant", ok: true,
    feed_url: "https://example.org/rss", site_url: "https://example.org/", items: [item] }],
  page: { groups: [{ id: "diy", name: "DIY", items: [item] }], shelf: [{ ...item, title: "Release" }] },
};

function checkShell(html) {
  for (const part of [mastheadAssets, signupAssets, signup(), footer(), 'id="menu"', 'id="theme"',
    'href="/feeds" aria-current="page"', 'href="#subscribe"', `href="/feeds.css?v=${assetRevision}"`, '<h1>Feeds</h1>']) {
    assert.equal(html.split(part).length, 2, part);
  }
  assert.doesNotMatch(html, /\/styles\.css|signup-trigger|<dialog|sectionnav|<script>/);
}

test("Pages keeps the hourly document's metadata, stories and sources even if JSON differs", async () => {
  const stored = renderFeedsPage(catalog, aggregate);
  const loaded = await loadFeeds({ SUBSCRIBERS: {
    async get(key) { return key === FEEDS_HTML_KEY ? stored : { feeds: [{ ok: true }] }; },
  } }, catalog);
  const html = renderFeedsLayout(catalog, loaded.aggregate, loaded.html);
  checkShell(html);
  for (const tag of stored.match(/<meta [^>]+>|<title>.*?<\/title>|<link rel="(?:canonical|alternate)"[^>]+>|<img [^>]+>/g)) {
    assert.ok(html.includes(tag), tag);
  }
  for (const part of ['href="#diy"', 'id="diy"', 'href="/feeds.opml"', item.url, item.date,
    "Updates &lt;today&gt;", "Home &amp; automation", "<details", "Release", aggregate.feeds[0].feed_url]) {
    assert.ok(html.includes(part), part);
  }
});

test("missing or incomplete HTML uses the stored aggregate with the same layout", () => {
  for (const stored of ["", "<html><head></head>"]) {
    const html = renderFeedsLayout(catalog, aggregate, stored);
    checkShell(html);
    assert.ok(html.includes(item.url));
  }
});

test("empty KV and the error response use the same signup and controls", async () => {
  const loaded = await loadFeeds({}, catalog);
  const response = fallbackFeedsLayout(new Request("https://hanews.org/feeds"), catalog);
  for (const html of [renderFeedsLayout(catalog, loaded.aggregate, loaded.html), await response.text()]) {
    checkShell(html);
    assert.match(html, /Updating\. Headlines are stored hourly/);
  }
});

test("generated topic, card and directory markup uses the shared styles", () => {
  const html = renderFeedsLayout(catalog, aggregate);
  for (const classes of ["topic-tabs filters", "grid topic-grid", "picture photo",
    "card-meta meta", "feed-shelf shelf"]) {
    assert.ok(html.includes(`class="${classes}"`), classes);
  }
  assert.match(html, /<h2 class="rule" id="diy-h">DIY<\/h2>/);
  assert.match(html, /<h2 class="rule" id="sources-h">Sources<\/h2>/);
  assert.match(html, /<\/details>\s*<section id="subscribe">[\s\S]*?<\/section>\s*<section class="sources-block"/);
});

test("both release and forum shelves get the shared shelf class", () => {
  const forum = {
    ...catalog.feeds.find(feed => feed.name === "Home Assistant Community: Blueprints Exchange"),
    ok: true,
    items: [{
      title: "Automation alerts", url: "https://community.home-assistant.io/t/42",
      category_id: 53, like_count: 5, op_like_count: 3, date: new Date().toISOString(),
    }],
  };
  const stored = renderFeedsPage(catalog, { ...aggregate, feeds: [...aggregate.feeds, forum] });
  const html = renderFeedsLayout(catalog, aggregate, stored);
  assert.ok(html.includes('<details class="feed-shelf shelf"><summary>Release notes &amp; industry</summary>'));
  assert.ok(html.includes('<details class="feed-shelf shelf"><summary>From the forums</summary>'));
});

test("stored structured data and existing heading classes survive wrapping", () => {
  const data = '<script type="application/ld+json">{"@type":"CollectionPage"}</script>';
  const stored = renderFeedsPage(catalog, aggregate)
    .replace("</head>", data + "<script>legacy()</script></head>")
    .replace('<h2 id="diy-h"', '<h2 class="topic-title" id="diy-h"');
  const html = renderFeedsLayout(catalog, aggregate, stored);
  assert.ok(html.includes(data));
  assert.doesNotMatch(html, /legacy\(\)|<[^>]*\sclass=[^>]*\sclass=/);
  assert.match(html, /<h2 class="topic-title rule" id="diy-h">/);
});

test("missing v6 HTML renders stored stories and ignores the old cached document", async () => {
  const kv = new Map([["feeds:aggregate", aggregate], ["feeds:html:v5", "<html>old monogram</html>"]]);
  const loaded = await loadFeeds({ SUBSCRIBERS: { get: key => kv.get(key) } }, catalog);
  assert.equal(loaded.cache, "kv");
  const html = renderFeedsLayout(catalog, loaded.aggregate, loaded.html);
  checkShell(html);
  assert.ok(html.includes(item.url) && html.includes(item.image));
  assert.doesNotMatch(html, /old monogram/);
});

test("stored and fallback listings omit guides and keep the separate Videos section", () => {
  const snapshot = { ...aggregate, page: { ...aggregate.page, videos: [
    { ...item, title: "Video clip", url: "https://youtu.be/abcdefghijk" },
  ] } };
  const stored = renderFeedsPage(catalog, snapshot)
    .replace('href="#diy"', 'href="#our-guides">Our Guides</a><a href="#diy"')
    .replace('<section class="sources-block"', '<section id="our-guides"><div>Past briefs</div></section><section class="sources-block"');
  assert.ok(stored.includes('id="videos"'));
  assert.ok(renderFeedsLayout(catalog, snapshot, stored).includes('href="/#our-guides">Our Guides'));
  for (const html of [renderFeedsLayout(catalog, snapshot, stored), renderFeedsLayout(catalog, snapshot)]) {
    checkShell(html);
    assert.ok(html.includes('href="#videos">Videos</a>'));
    assert.match(html, /id="diy".*id="videos".*Video clip.*<details class="feed-shelf shelf"/s);
    assert.doesNotMatch(html, /id="our-guides"|Past briefs|href="#our-guides"/);
    assert.ok(html.includes(item.url));
  }
});
