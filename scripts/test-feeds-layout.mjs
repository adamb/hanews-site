import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fallbackFeedsResponse, loadFeeds, renderFeedsPage } from "../functions/_feeds.js";
import { renderFeedsLayout } from "../functions/_feeds-layout.js";
import { footer, mastheadAssets } from "../functions/_masthead.js";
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
    'href="/feeds" aria-current="page"', 'href="#subscribe"', 'href="/feeds.css"']) {
    assert.equal(html.split(part).length, 2, part);
  }
  assert.doesNotMatch(html, /\/styles\.css|signup-trigger|<dialog|sectionnav|<script>/);
}

test("Pages keeps the hourly document's metadata, stories and sources even if JSON differs", async () => {
  const stored = renderFeedsPage(catalog, aggregate);
  const loaded = await loadFeeds({ SUBSCRIBERS: {
    async get(key) { return key === "feeds:html" ? stored : { feeds: [{ ok: true }] }; },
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
  const response = fallbackFeedsResponse(new Request("https://hanews.org/feeds"), catalog, renderFeedsLayout);
  for (const html of [renderFeedsLayout(catalog, loaded.aggregate, loaded.html), await response.text()]) {
    checkShell(html);
    assert.match(html, /Updating\. Headlines are stored hourly/);
  }
});
