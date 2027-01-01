import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { qualifiesForForum } from "../functions/_forums.js";

import {
  HOUR_CACHE,
  USER_AGENT,
  activeFeeds,
  aggregateFreshForMs,
  arcticSearchUrl,
  cacheControlFor,
  categoriesOf,
  dedupeItems,
  fetchOne,
  filterStoryImages,
  FEEDS_HTML_KEY,
  FEEDS_KV_KEY,
  formatAst,
  forumItems,
  isLowPriority,
  loadFeeds,
  mergeResults,
  nearDuplicate,
  parseArctic,
  parseFeed,
  prepareAggregate,
  prepareFeedItems,
  refreshFeeds,
  renderFeedsPage,
  safeImageUrl,
  renderOpml,
  sectionItems,
} from "../functions/_feeds.js";

const catalog = JSON.parse(
  readFileSync(new URL("../data/feeds.json", import.meta.url), "utf8")
);

const RSS = `<?xml version="1.0"?>
<rss version="2.0">
  <channel>
    <title>Example</title>
    <item>
      <title><![CDATA[OpenWrt &amp; friends]]></title>
      <link>https://example.com/one</link>
      <pubDate>Wed, 21 Oct 2026 09:50:17 +0000</pubDate>
      <description><![CDATA[<p>Patches landed &amp; the site is back. <script>alert(1)</script></p>
        <p><small>11 posts - 9 participants</small></p>
        <p><a href="https://example.com/one">Read full topic</a></p>]]></description>
      <guid isPermaLink="false">not-a-url</guid>
    </item>
    <item>
      <title>Skip me</title>
      <link>javascript:alert(1)</link>
    </item>
  </channel>
</rss>`;

const ATOM = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>Blog</title>
  <link href="https://example.com/atom.xml" rel="self"/>
  <entry>
    <title type="html"><![CDATA[No device left behind]]></title>
    <link href="/blog/aux-2/"/>
    <updated>2026-11-11T00:00:01+00:00</updated>
    <content type="html"><![CDATA[<p>${"Word ".repeat(80)}</p>]]></content>
  </entry>
  <entry>
    <link rel="self" href="https://example.com/atom.xml"/>
    <link rel="alternate" type="text/html" href="https://example.com/real"/>
    <title>Alternate wins</title>
    <published>2026-11-01T15:00:00Z</published>
    <summary type="html"><![CDATA[A short summary that is definitely long enough to keep.]]></summary>
  </entry>
</feed>`;

test("catalog keeps only showcase and official forums, with no unvetted Reddit feeds", () => {
  const feeds = activeFeeds(catalog);
  assert.equal(feeds.length, 193);
  assert.equal(feeds.length, catalog.total);
  const forumFeeds = feeds.filter(f => /community\.home-assistant\.io|forum\.|\/forum\//i.test(f.feed_url));
  assert.deepEqual(forumFeeds.map(f => f.name), [
    "OpenWrt release and security announcements",
    "Home Assistant Community: Community Guides",
    "Home Assistant Community: Blueprints Exchange",
    "Home Assistant Community: Dashboards & Frontend",
    "OpenWrt Forum: Community Builds & Packages",
    "Proxmox Forum: Announcements",
  ]);
  assert.equal(forumFeeds.filter(f => f.intake === "discourse" && isLowPriority(f)).length, 4);
  assert.equal(feeds.filter((feed) => feed.status === "dropped").length, 0);
  assert.equal(feeds.filter((feed) => isLowPriority(feed)).length, 103);
  assert.equal(feeds.filter((feed) => feed.intake === "arctic-shift").length, 0);
  assert.deepEqual(categoriesOf(catalog, feeds), [
    "Home Assistant",
    "Matter & Thread",
    "OpenWrt & networking",
    "ESPHome & DIY",
    "LoRaWAN & mesh radio",
    "Smart home news",
  ]);
  assert.equal(feeds.some((feed) => feed.feed_url === "https://forum.openwrt.org/latest.rss"), false);
  assert.equal(feeds.some((feed) => /stacey/i.test(feed.name)), false);
  assert.equal(
    feeds.some((feed) => String(feed.feed_url).includes("hackaday.com/tag/home-automation")),
    false
  );
  assert.equal(
    feeds.some((feed) => feed.feed_url === "https://www.howtogeek.com/feed/category/smart-home/"),
    true
  );
  assert.equal(feeds.some((feed) => /https?:\/\/([^/]*\.)?reddit\.com/i.test(feed.feed_url)), false);
  const opml = renderOpml(catalog);
  assert.equal((opml.match(/xmlUrl="/g) || []).length, feeds.length);
  assert.equal(opml.includes("staceyoniot.com"), false);
  assert.equal(opml.includes("hackaday.com/tag/home-automation"), false);
  assert.equal(opml.includes("forum.openwrt.org/c/announcements/14.rss"), true);
  assert.equal(opml.includes("https://www.howtogeek.com/feed/category/smart-home/"), true);
  assert.equal(opml.includes("contributors.home-assistant.io/blog/rss.xml"), true);
  assert.equal(opml.includes("https://www.reddit.com/r/homeassistant/.rss"), false);
  assert.equal(opml.includes("Arctic Shift"), false);
  assert.equal(opml.includes("arctic-shift.photon-reddit.com"), false);
  const dropped = activeFeeds({
    categories: ["Home Assistant"],
    feeds: [
      {
        name: "Gone",
        category: "Home Assistant",
        feed_url: "https://example.com/gone.xml",
        status: "dropped",
        intake: "rss",
      },
    ],
  });
  assert.equal(dropped.length, 0);
});

test("parses RSS and Atom, strips markup, and rejects javascript urls", () => {
  const rss = parseFeed(RSS);
  assert.equal(rss.ok, true);
  assert.equal(rss.items.length, 1);
  assert.equal(rss.items[0].title, "OpenWrt & friends");
  assert.equal(rss.items[0].url, "https://example.com/one");
  assert.equal(rss.items[0].date, "2026-10-21T09:50:17.000Z");
  assert.ok(rss.items[0].excerpt.includes("Patches landed & the site is back"));
  assert.equal(rss.items[0].excerpt.includes("Read full topic"), false);
  assert.equal(rss.items[0].excerpt.includes("<script>"), false);
  assert.ok(rss.items[0].excerpt.length <= 300);

  const atom = parseFeed(ATOM, "https://example.com/atom.xml");
  assert.equal(atom.items.length, 2);
  assert.equal(atom.items[0].title, "No device left behind");
  assert.equal(atom.items[0].url, "https://example.com/blog/aux-2/");
  assert.equal(atom.items[0].date, "2026-11-11T00:00:01.000Z");
  assert.ok(atom.items[0].excerpt.length <= 300);
  assert.ok(atom.items[0].excerpt.endsWith("…"));
  assert.equal(atom.items[1].url, "https://example.com/real");
});

test("HTML challenge pages are not feeds", () => {
  const parsed = parseFeed("<!DOCTYPE html><html><title>Just a moment</title></html>");
  assert.equal(parsed.ok, false);
  assert.equal(parsed.error, "not a feed");
});

test("AST timestamps use America/Puerto_Rico", () => {
  assert.equal(formatAst("2026-11-16T06:40:00Z", true), "Nov 16, 2026, 2:40 AM AST");
  assert.equal(formatAst("2026-11-16T06:40:00Z", false), "Nov 16, 2:40 AM AST");
  assert.equal(formatAst(null, true), "Seen");
});

test("dedupes a release tag against its blog post and keeps distinct headlines", () => {
  const github = {
    title: "2026.11.1",
    url: "https://github.com/home-assistant/core/releases/tag/2026.11.1",
    feed_url: "https://github.com/home-assistant/core/releases.atom",
    date: "2026-11-09T18:52:28.000Z",
  };
  const blog = {
    title: "2026.11.1",
    url: "https://www.home-assistant.io/blog/2026/11/09/release/",
    feed_url: "https://www.home-assistant.io/atom.xml",
    date: "2026-11-09T18:00:00.000Z",
  };
  const other = {
    title: "No device left behind: Home Assistant Connect AUX-2",
    url: "https://www.home-assistant.io/blog/aux",
    feed_url: "https://www.home-assistant.io/atom.xml",
    date: "2026-11-11T00:00:01.000Z",
  };
  const reddit = {
    title: "Home Assistant Connect AUX-2",
    url: "https://www.reddit.com/r/homeassistant/comments/1",
    feed_url: "https://www.reddit.com/r/homeassistant/.rss",
    date: "2026-11-11T20:00:00.000Z",
  };
  assert.equal(nearDuplicate(github, blog), true);
  assert.equal(nearDuplicate(other, reddit), false);
  assert.equal(
    nearDuplicate(
      { title: "v25.12.6" },
      { title: "OpenWrt 25.12.6 - Service Release" }
    ),
    true
  );
  const kept = dedupeItems([github, blog]);
  assert.equal(kept.length, 1);
  assert.equal(kept[0].url, blog.url);
});

test("drops revoked and test tags unless that is all a feed has", () => {
  const feed = {
    feed_url: "https://github.com/meshtastic/firmware/releases.atom",
    items: [
      { title: "Meshtastic Firmware 2.8.0", url: "https://example.com/stable", date: "2026-10-01T00:00:00Z" },
      { title: "Meshtastic Firmware 2.8.2 Alpha (Revoked)", url: "https://example.com/alpha", date: "2026-11-03T00:00:00Z" },
    ],
  };
  const titles = prepareFeedItems(feed).map((item) => item.title);
  assert.deepEqual(titles, ["Meshtastic Firmware 2.8.0"]);
  const sdk = prepareFeedItems({
    feed_url: "https://github.com/project-chip/connectedhomeip/releases.atom",
    items: [
      { title: "v1.6.1.0 Release", url: "https://example.com/rel", date: "2026-09-25T00:00:00Z" },
      { title: "v1.7-te2: ConnectNetwork test", url: "https://example.com/te", date: "2026-09-16T00:00:00Z" },
    ],
  }).map((item) => item.title);
  assert.deepEqual(sdk, ["v1.6.1.0 Release"]);

  const onlyTest = prepareFeedItems({
    feed_url: "https://github.com/chirpstack/chirpstack/releases.atom",
    items: [{ title: "v4.20.1-test.2", url: "https://example.com/test", date: "2026-11-04T00:00:00Z" }],
  });
  assert.equal(onlyTest.length, 1);
});

test("keeps the last good items when a refresh fails", () => {
  const previous = {
    feeds: [
      {
        feed_url: "https://example.com/rss",
        ok: true,
        fetchedAt: "2026-11-15T12:00:00.000Z",
        lastOkAt: "2026-11-15T12:00:00.000Z",
        items: [{ title: "Old", url: "https://example.com/old", date: "2026-11-15T12:00:00.000Z" }],
      },
    ],
  };
  const merged = mergeResults(previous, [
    {
      name: "Example",
      feed_url: "https://example.com/rss",
      ok: false,
      error: "HTTP 429",
      fetchedAt: "2026-11-16T12:00:00.000Z",
      items: [],
    },
  ]);
  assert.equal(merged[0].retained, true);
  assert.equal(merged[0].items[0].title, "Old");
  assert.equal(merged[0].error, "HTTP 429");
  assert.equal(merged[0].lastOkAt, "2026-11-15T12:00:00.000Z");
});

test("page renders six sections, nav, footer, and escaped titles", () => {
  const feeds = categoriesOf(catalog, []).map((category, index) => ({
    name: "Source " + category,
    site_url: "https://example.com/" + index,
    feed_url: "https://example.com/" + index + "/rss",
    category,
    ok: true,
    error: null,
    fetchedAt: "2026-11-16T06:40:00.000Z",
    lastOkAt: "2026-11-16T06:40:00.000Z",
    items: [
      {
        title: category + " <script>alert(1)</script>",
        url: "https://example.com/post/" + index,
        date: "2026-11-16T06:40:00.000Z",
        excerpt: "Excerpt for " + category,
      },
    ],
  }));
  const html = renderFeedsPage(catalog, prepareAggregate({
    refreshedAt: "2026-11-16T06:40:00.000Z",
    stale: false,
    feeds,
  }));
  for (const name of ["Home Assistant", "Matter &amp; Thread", "Networking &amp; Wi-Fi", "DIY &amp; Sensors", "Smart home"]) {
    assert.ok(html.includes(">" + name + "<"), name);
  }
  assert.match(html, /class="story-card lead/);
  assert.match(html, /Updated hourly\. Last refresh: Nov 16, 2026, 2:40 AM AST/);
  assert.match(html, /aria-current="page">FEEDS</);
  assert.match(html, /class="foot"/);
  assert.match(html, /signup-trigger/);
  assert.match(html, /rel="noopener noreferrer"/);
  assert.equal(html.includes("<script>alert"), false);
  assert.ok(html.includes("alert(1)"));
  assert.equal(sectionItems(feeds, "Home Assistant").length, 1);
  assert.equal(cacheControlFor({ feeds }), HOUR_CACHE);
  assert.equal(cacheControlFor({ feeds: [{ ok: false, items: [] }] }), "public, max-age=120");
});

test("low-priority feeds stay out of the main river and in the shelf", () => {
  const feeds = [
    {
      name: "How-To Geek: Smart Home",
      category: "Smart home news",
      priority: "high",
      feed_url: "https://www.howtogeek.com/feed/category/smart-home/",
      items: [
        {
          title: "A practical automation",
          url: "https://www.howtogeek.com/example/",
          date: "2026-11-16T12:00:00.000Z",
          excerpt: "Do this at home.",
        },
      ],
    },
    {
      name: "Home Assistant Core releases",
      category: "Home Assistant",
      priority: "low",
      status: "deprioritize",
      feed_url: "https://github.com/home-assistant/core/releases.atom",
      items: [
        {
          title: "2026.11.2",
          url: "https://github.com/home-assistant/core/releases/tag/2026.11.2",
          date: "2026-11-16T20:00:00.000Z",
          excerpt: "",
        },
      ],
    },
  ];
  assert.equal(sectionItems(feeds, "Home Assistant").length, 0);
  const shelf = sectionItems(feeds, "Home Assistant", { low: true });
  assert.equal(shelf.length, 1);
  assert.equal(shelf[0].title, "2026.11.2");
  assert.equal(sectionItems(feeds, "Smart home news").length, 1);
  const html = renderFeedsPage(
    { categories: ["Home Assistant", "Smart home news"] },
    prepareAggregate({ refreshedAt: "2026-11-16T06:40:00.000Z", stale: false, feeds })
  );
  assert.match(html, /<details class="feed-shelf"><summary>Release notes &amp; industry<\/summary>/);
  const shelfStart = html.indexOf("<details class=\"feed-shelf\">");
  const shelfHtml = html.slice(shelfStart, html.indexOf("</details>", shelfStart));
  assert.ok(shelfHtml.includes("2026.11.2"));
  assert.equal(shelfHtml.includes("A practical automation"), false);
  assert.ok(html.includes("A practical automation"));
});

test("fetch sends the bot user agent and retries HTTP 429 once", async () => {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, ua: init.headers["User-Agent"] });
    if (calls.length === 1) return new Response("slow down", { status: 429 });
    return new Response(RSS, {
      status: 200,
      headers: { "Content-Type": "application/rss+xml" },
    });
  };
  const feed = {
    name: "Example",
    site_url: "https://example.com",
    feed_url: "https://example.com/rss",
    category: "Home Assistant",
  };
  const result = await fetchOne(feed, { fetch: fetchImpl, retryDelayMs: 0, timeoutMs: 1000 });
  assert.equal(calls.length, 2);
  assert.equal(calls[0].ua, USER_AGENT);
  assert.equal(result.ok, true);
  assert.equal(result.items[0].title, "OpenWrt & friends");
});

test("refresh caps concurrency", async () => {
  let active = 0;
  let maxActive = 0;
  const fetchImpl = async () => {
    active += 1;
    maxActive = Math.max(maxActive, active);
    await new Promise((resolve) => setTimeout(resolve, 30));
    active -= 1;
    return new Response(RSS, { status: 200 });
  };
  const feeds = Array.from({ length: 8 }, (_, i) => ({
    name: "F" + i,
    site_url: "https://example.com/" + i,
    feed_url: "https://example.com/" + i + "/rss",
    category: "Home Assistant",
  }));
  const results = await refreshFeeds(feeds, {
    fetch: fetchImpl,
    concurrency: 3,
    staggerMs: 0,
    retryDelayMs: 0,
  });
  assert.equal(results.length, 8);
  assert.ok(results.every((feed) => feed.ok));
  assert.ok(maxActive <= 3, "max active " + maxActive);
});

const ARCTIC_FEED = {
  name: "r/homeassistant",
  site_url: "https://www.reddit.com/r/homeassistant/",
  feed_url: "https://arctic-shift.photon-reddit.com/api/posts/search?subreddit=homeassistant",
  category: "Home Assistant",
  format: "arctic-shift",
  intake: "arctic-shift",
  status: "replace",
  priority: "normal",
  subreddit: "homeassistant",
  arctic: {
    endpoint: "https://arctic-shift.photon-reddit.com/api/posts/search",
    fields: "title,created_utc,score,id,selftext,subreddit,permalink",
    after: "168h",
    limit: 60,
    min_score: 15,
    min_score_age_hours: 36,
    link_template: "https://www.reddit.com/r/{subreddit}/comments/{id}/",
  },
};

test("arctic-shift queries by epoch seconds and retries a 422 with limit 25", async () => {
  const nowSec = 1763330000;
  const calls = [];
  const fetchImpl = async (url) => {
    calls.push(String(url));
    const parsed = new URL(url);
    assert.equal(parsed.host, "arctic-shift.photon-reddit.com");
    assert.equal(parsed.searchParams.get("subreddit"), "homeassistant");
    assert.equal(parsed.searchParams.get("after"), String(nowSec - 168 * 3600));
    assert.equal(
      parsed.searchParams.get("fields"),
      "title,created_utc,score,id,selftext,subreddit"
    );
    assert.equal(parsed.searchParams.has("permalink"), false);
    assert.equal(String(url).includes("permalink"), false);
    assert.equal(parsed.host.endsWith(".reddit.com") || parsed.host === "reddit.com", false);
    if (parsed.searchParams.get("limit") === "60") {
      return new Response("unprocessable", { status: 422 });
    }
    assert.equal(parsed.searchParams.get("limit"), "25");
    const young = nowSec - 2 * 3600;
    const old = nowSec - 50 * 3600;
    const data = [
      {
        id: "oldhot1",
        title: "Old hot post",
        score: 40,
        created_utc: old,
        selftext: "A useful writeup of a Home Assistant dashboard that is long enough.",
        subreddit: "homeassistant",
      },
      {
        id: "oldquiet",
        title: "Old quiet post",
        score: 2,
        created_utc: old - 10,
        selftext: "This older post is under the score floor and must be hidden.",
        subreddit: "homeassistant",
      },
      {
        id: "newquiet",
        title: "New quiet post",
        score: 1,
        created_utc: young,
        selftext: "Just asked this today, scores have not caught up yet at all.",
        subreddit: "homeassistant",
      },
    ];
    for (let i = 0; i < 6; i++) {
      data.push({
        id: "fresh" + i,
        title: "Fresh post " + i,
        score: 1,
        created_utc: young - i * 60,
        selftext: "Another brand new post that should be capped in the kept list.",
        subreddit: "homeassistant",
      });
    }
    return new Response(JSON.stringify({ data }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };
  const result = await fetchOne(ARCTIC_FEED, { fetch: fetchImpl, nowSec, timeoutMs: 1000 });
  assert.equal(calls.length, 2);
  assert.equal(calls[0].includes("User-Agent"), false);
  assert.equal(result.ok, true);
  assert.equal(result.error, null);
  const titles = result.items.map((item) => item.title);
  assert.equal(titles.includes("Old quiet post"), false);
  assert.equal(titles.includes("Old hot post"), true);
  assert.equal(titles.includes("New quiet post"), true);
  assert.ok(titles.filter((title) => title.startsWith("Fresh post")).length <= 4);
  const fresh = result.items.find((item) => item.title === "New quiet post");
  assert.equal(fresh.url, "https://www.reddit.com/r/homeassistant/comments/newquiet/");
  assert.ok(fresh.excerpt.length >= 20);
  assert.equal(calls.some((url) => url.includes("www.reddit.com")), false);
});

test("arctic-shift retries one HTTP 429 and does not call reddit.com", async () => {
  const calls = [];
  const fetchImpl = async (url) => {
    calls.push(String(url));
    if (calls.length === 1) return new Response("slow", { status: 429 });
    return new Response(
      JSON.stringify({
        data: [
          {
            id: "abc123",
            title: "Recovered post",
            score: 20,
            created_utc: 1763330000 - 100,
            selftext: "Long enough selftext to keep as an excerpt here.",
            subreddit: "homeassistant",
          },
        ],
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  };
  const result = await fetchOne(ARCTIC_FEED, {
    fetch: fetchImpl,
    nowSec: 1763330000,
    retryDelayMs: 0,
    timeoutMs: 1000,
  });
  assert.equal(calls.length, 2);
  assert.equal(result.ok, true);
  assert.equal(result.items[0].url, "https://www.reddit.com/r/homeassistant/comments/abc123/");
  assert.equal(calls.every((url) => !new URL(url).host.endsWith(".reddit.com")), true);
  assert.equal(aggregateFreshForMs([{ intake: "arctic-shift", ok: false, error: "HTTP 429" }]), 90000);
  assert.equal(aggregateFreshForMs([{ intake: "arctic-shift", ok: true, error: null }]), 60 * 60 * 1000);
});

test("arctic-shift requests run one at a time", async () => {
  let active = 0;
  let maxActive = 0;
  const fetchImpl = async () => {
    active += 1;
    maxActive = Math.max(maxActive, active);
    await new Promise((resolve) => setTimeout(resolve, 30));
    active -= 1;
    return new Response(JSON.stringify({ data: [] }), { status: 200 });
  };
  const feeds = ["homeassistant", "openwrt", "esphome"].map((sub) => ({
    ...ARCTIC_FEED,
    name: "r/" + sub,
    subreddit: sub,
    feed_url: "https://arctic-shift.photon-reddit.com/api/posts/search?subreddit=" + sub,
  }));
  const results = await refreshFeeds(feeds, {
    fetch: fetchImpl,
    staggerMs: 0,
    timeoutMs: 1000,
    nowSec: 1763330000,
  });
  assert.equal(results.length, 3);
  assert.ok(results.every((feed) => feed.ok));
  assert.equal(maxActive, 1);
});

test("arctic-shift does not fall back to reddit.com RSS", async () => {
  const calls = [];
  const fetchImpl = async (url) => {
    calls.push(String(url));
    return new Response("nope", { status: 500 });
  };
  const result = await fetchOne(ARCTIC_FEED, {
    fetch: fetchImpl,
    nowSec: 1763330000,
    timeoutMs: 1000,
  });
  assert.equal(result.ok, false);
  assert.equal(result.error, "HTTP 500");
  assert.equal(result.items.length, 0);
  assert.equal(calls.length, 1);
  assert.equal(new URL(calls[0]).host.endsWith(".reddit.com"), false);
  const blocked = await fetchOne(
    {
      name: "r/homeassistant",
      site_url: "https://www.reddit.com/r/homeassistant/",
      feed_url: "https://www.reddit.com/r/homeassistant/.rss",
      category: "Home Assistant",
      intake: "rss",
    },
    { fetch: fetchImpl, timeoutMs: 1000 }
  );
  assert.equal(blocked.error, "reddit rss disabled");
  assert.equal(calls.length, 1);
});

test("a failing source does not reject the rest of the refresh", async () => {
  const fetchImpl = async (url) => {
    if (String(url).includes("bad.example")) throw new Error("socket hang up");
    return new Response(RSS, { status: 200 });
  };
  const results = await refreshFeeds(
    [
      {
        name: "Bad",
        site_url: "https://bad.example",
        feed_url: "https://bad.example/rss",
        category: "Home Assistant",
        intake: "rss",
      },
      {
        name: "Good",
        site_url: "https://example.com",
        feed_url: "https://example.com/rss",
        category: "Home Assistant",
        intake: "rss",
      },
    ],
    { fetch: fetchImpl, concurrency: 2, staggerMs: 0, retryDelayMs: 0, timeoutMs: 1000 }
  );
  assert.equal(results[0].ok, false);
  assert.equal(results[0].error, "network error");
  assert.equal(results[1].ok, true);
  assert.equal(results[1].items[0].title, "OpenWrt & friends");
});

test("a visitor read uses KV and does not fetch", async () => {
  let fetched = false;
  const original = globalThis.fetch;
  globalThis.fetch = async () => {
    fetched = true;
    throw new Error("visitor path fetched");
  };
  try {
    const stored = {
      refreshedAt: "2026-11-17T04:00:00.000Z",
      feeds: [
        {
          name: "How-To Geek: Smart Home",
          category: "Smart home news",
          priority: "high",
          site_url: "https://www.howtogeek.com/smart-home/",
          feed_url: "https://www.howtogeek.com/feed/category/smart-home/",
          ok: true,
          fetchedAt: "2026-11-17T04:00:00.000Z",
          lastOkAt: "2026-11-17T04:00:00.000Z",
          items: [
            {
              title: "My smart home started swearing",
              url: "https://www.howtogeek.com/example/",
              date: "2026-11-17T03:00:00.000Z",
              excerpt: "A short excerpt.",
            },
          ],
        },
      ],
    };
    const env = {
      SUBSCRIBERS: {
        async get(key, type) {
          if (key === "feeds:html") return "<html>Unvetted post</html>";
          if (key === FEEDS_HTML_KEY) return null;
          assert.equal(key, FEEDS_KV_KEY);
          assert.equal(type, "json");
          return stored;
        },
      },
    };
    const loaded = await loadFeeds(env, catalog);
    assert.equal(loaded.cache, "kv");
    assert.equal(loaded.cacheControl, HOUR_CACHE);
    const html = renderFeedsPage(catalog, prepareAggregate(loaded.aggregate));
    assert.doesNotMatch(html, /class="switch"|href="\/v[123]|>V[123]</);
    assert.match(html, /My smart home started swearing/);
    assert.match(html, /Updated hourly\. Last refresh:/);
    const empty = await loadFeeds({ SUBSCRIBERS: { async get() { return null; } } }, catalog);
    assert.equal(empty.cache, "empty");
    const updating = renderFeedsPage(catalog, empty.aggregate);
    assert.match(updating, /Updating\. Headlines are stored hourly/);
    assert.match(updating, /class="feed-empty">Updating\./);
    assert.match(updating, /<span class="sep" aria-hidden="true">·<\/span> Updating/);
    assert.equal(fetched, false);
    const pages = readFileSync(new URL("../functions/feeds.js", import.meta.url), "utf8");
    assert.equal(pages.includes("refreshFeeds"), false);
    assert.equal(pages.includes("fetch("), false);
  } finally {
    globalThis.fetch = original;
  }
});

test("topic rules classify an item and send every Reddit post to the community", async () => {
  const { classifyItem } = await import("../functions/feed-topics.js");
  assert.equal(
    classifyItem({ title: "Best Matter lock for a rental", excerpt: "A buying guide." }, { category: "Smart home news" }),
    "buying"
  );
  assert.equal(
    classifyItem({ title: "Frigate doorbell on the porch", excerpt: "" }, { category: "Smart home news" }),
    "cameras"
  );
  assert.equal(
    classifyItem({ title: "Weekend project", excerpt: "" }, { category: "ESPHome & DIY" }),
    "diy"
  );
  assert.equal(
    classifyItem({ title: "A quiet evening at home", excerpt: "Nothing specific." }, { category: "Smart home news" }),
    "smart-home"
  );
  assert.equal(
    classifyItem({ title: "Preview of the next release", excerpt: "" }, { category: "Smart home news" }),
    "smart-home"
  );
  assert.equal(
    classifyItem({ title: "We now make the best repeaters", excerpt: "" }, { category: "Home Assistant" }),
    "home-assistant"
  );
  assert.equal(
    classifyItem({ title: "A Zigbee bulb pairing guide", excerpt: "" }, { category: "Smart home news" }),
    "shelf"
  );
  assert.equal(
    classifyItem(
      { title: "Need help with a dashboard", excerpt: "", url: "https://www.reddit.com/r/homeassistant/comments/abc/" },
      { intake: "arctic-shift", category: "Home Assistant" }
    ),
    "community"
  );
  assert.equal(safeImageUrl("https://cdn.example.com/a.jpg?x=1&amp;y=2"), "https://cdn.example.com/a.jpg?x=1&y=2");
});

test("an old aggregate renders without regrouping, and a failed source keeps recent items", () => {
  const feeds = [
    {
      name: "How-To Geek: Smart Home",
      category: "Smart home news",
      priority: "high",
      feed_url: "https://www.howtogeek.com/feed/category/smart-home/",
      ok: true,
      items: [{ title: "Older headline", url: "https://www.howtogeek.com/old/", date: "2026-11-16T12:00:00.000Z", excerpt: "Still here." }],
    },
  ];
  const html = renderFeedsPage(catalog, { refreshedAt: "2026-11-16T06:40:00.000Z", stale: false, feeds });
  assert.match(html, /Older headline/);
  assert.match(html, />Latest</);
  assert.equal(html.includes("topic-tabs"), false);
  const merged = mergeResults(
    {
      feeds: [
        {
          feed_url: "https://example.com/rss",
          ok: true,
          lastOkAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
          items: [{ title: "Kept", url: "https://example.com/kept", date: "2026-11-16T12:00:00.000Z" }],
        },
      ],
    },
    [{ feed_url: "https://example.com/rss", ok: false, error: "HTTP 500", items: [] }]
  );
  assert.equal(merged[0].items[0].title, "Kept");
  assert.equal(merged[0].retained, true);
  assert.equal(merged[0].stale, false);
});

test("feed items pick up a thumbnail, an enclosure, or a YouTube image", () => {
  const xml = `<?xml version="1.0"?>
  <rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/">
    <channel>
      <item>
        <title>Thumb story</title>
        <link>https://example.com/thumb</link>
        <media:thumbnail url="https://cdn.example.com/a.jpg"/>
      </item>
      <item>
        <title>Enclosure story</title>
        <link>https://example.com/enc</link>
        <enclosure url="https://cdn.example.com/b.png" type="image/png"/>
      </item>
      <item>
        <title>Video story</title>
        <link>https://www.youtube.com/watch?v=abcdefghijk</link>
      </item>
    </channel>
  </rss>`;
  const parsed = parseFeed(xml, "https://example.com/rss");
  assert.equal(parsed.items.find((item) => item.title === "Thumb story").image, "https://cdn.example.com/a.jpg");
  assert.equal(parsed.items.find((item) => item.title === "Enclosure story").image, "https://cdn.example.com/b.png");
  assert.equal(
    parsed.items.find((item) => item.title === "Video story").image,
    "https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg"
  );
});

test("parseArctic applies min_score only after the age window", () => {
  const nowSec = 1763330000;
  const parsed = parseArctic(
    JSON.stringify({
      data: [
        { id: "aa", title: "Young", score: 1, created_utc: nowSec - 3600, selftext: "", subreddit: "openwrt" },
        { id: "bb", title: "Old enough", score: 3, created_utc: nowSec - 40 * 3600, selftext: "", subreddit: "openwrt" },
        { id: "cc", title: "Old and hot", score: 9, created_utc: nowSec - 40 * 3600, selftext: "", subreddit: "openwrt" },
      ],
    }),
    { ...ARCTIC_FEED, subreddit: "openwrt", arctic: { ...ARCTIC_FEED.arctic, min_score: 8 } },
    nowSec
  );
  assert.equal(parsed.ok, true);
  assert.deepEqual(
    parsed.items.map((item) => item.title).sort(),
    ["Old and hot", "Young"]
  );
  const url = arcticSearchUrl(ARCTIC_FEED, 60, nowSec);
  assert.equal(new URL(url).searchParams.get("fields").includes("permalink"), false);
});

const blueprints = catalog.feeds.find(f => f.name === "Home Assistant Community: Blueprints Exchange");

const showcaseNow = Date.now();
const daysAgo = days => new Date(showcaseNow - days * 86400000).toISOString();
function listing(rows) {
  const topics = rows.map((overrides, i) => ({
    category_id: 53, id: i + 1, title: "Project " + i, like_count: 12, views: 900,
    visible: true, archived: false, archetype: "regular", created_at: daysAgo(1), ...overrides,
  }));
  return Response.json({ topic_list: { topics } });
}

test("the 30-day window includes its boundary and requires a real creation date", () => {
  const post = { title: "Weather card", category_id: 34, like_count: 8, date: daysAgo(30) };
  assert.equal(qualifiesForForum(post, 34, showcaseNow), true);
  assert.equal(qualifiesForForum(post, 34, showcaseNow + 1), false);
  assert.equal(qualifiesForForum({ ...post, date: null }, 34, showcaseNow), false);
});

test("monthly showcase checks category, title, status and creation date before limiting", async () => {
  const result = await fetchOne(blueprints, {
    timeoutMs: 500,
    fetch: async () => listing([
      { category_id: 36 }, { category_id: null }, { pinned: true }, { pinned_globally: true },
      { archived: true }, { visible: false }, { archetype: "private_message" }, { id: null },
      { created_at: daysAgo(31), bumped_at: daysAgo(1) }, { created_at: daysAgo(-1) }, { created_at: "bad" },
      ...["About Blueprints", "Which relay should I buy? ", "Need help wiring a relay", "Help! Wiring",
        "Issue with fan", "Problem with pairing", "[Request] sensor", "Looking for a blueprint",
        "New support thread"].map(title => ({ title })),
      { title: "Popular project", created_at: daysAgo(24) },
      { title: "Recent project", created_at: daysAgo(2) },
      { title: "Older project", created_at: daysAgo(29) },
      { title: "Another project", created_at: daysAgo(7) },
      { title: "Fifth-ranked project", created_at: daysAgo(1) },
    ]),
  });
  assert.equal(result.ok, true);
  assert.deepEqual(result.items.map(i => i.title), [
    "Recent project", "Another project", "Popular project", "Older project",
  ]);
});

test("original-post likes take precedence over thread likes, including zero", async () => {
  const result = await fetchOne(blueprints, {
    timeoutMs: 500,
    fetch: async () => listing([
      { title: "Motion Light", op_like_count: 0 }, { op_like_count: 1 }, { op_like_count: 2, views: 299 },
      { op_like_count: null }, { op_like_count: "3" }, { like_count: "5" }, { like_count: null },
      { title: "IKEA Somrig Remote Z2M Initial Press - Low Latency", like_count: 0 },
      { like_count: 2, views: 5000 }, { like_count: 4, views: 299 }, { like_count: 3, views: null },
      { op_like_count: 3, like_count: 3, views: 20 },
      { op_like_count: 2, like_count: 2, views: 300 },
      { like_count: 5, views: 20 }, { like_count: 3, views: 300 },
    ]),
  });
  assert.deepEqual(result.items.map(i => [i.category_id, i.op_like_count, i.like_count, i.views]), [
    [53, 3, 3, 20], [53, 2, 2, 300], [53, undefined, 5, 20], [53, undefined, 3, 300],
  ]);
  assert.equal(result.items[0].url, "https://community.home-assistant.io/t/12");
});

test("HA listings are serialized and retry HTTP 429 only once", async () => {
  const feeds = catalog.feeds.filter(f => f.intake === "discourse" && f.name.startsWith("Home Assistant"));
  const attempts = new Map();
  let active = 0, peak = 0;
  const results = await refreshFeeds(feeds, {
    timeoutMs: 500, staggerMs: 0, retryDelayMs: 1,
    fetch: async url => {
      const count = (attempts.get(url) || 0) + 1;
      attempts.set(url, count);
      peak = Math.max(peak, ++active);
      await new Promise(resolve => setImmediate(resolve));
      active--;
      if (count === 1 || url.includes("/53/")) return new Response(null, { status: 429 });
      return listing([]);
    },
  });
  assert.equal(peak, 1);
  assert.deepEqual([...attempts.values()], [2, 2, 2]);
  assert.deepEqual(results.map(f => f.error), [null, "HTTP 429", null]);
});

test("transient failures retain only still-qualified Discourse items, never RSS or invalid listings", async () => {
  const previous = await fetchOne(blueprints, { timeoutMs: 500, fetch: async () => listing([{ op_like_count: 3 }]) });
  const [good] = previous.items;
  previous.items.push(
    { title: "Legacy RSS item", url: "https://community.home-assistant.io/t/12" },
    { ...good, date: daysAgo(31) }, { ...good, category_id: 36 }, { ...good, like_count: undefined },
    { ...good, op_like_count: 0 }, { ...good, title: "Looking for a relay" },
    { ...good, url: "https://example.com/t/1" },
  );
  for (const fetch of [
    async () => { throw new Error("offline"); },
    async () => new Response(null, { status: 429 }),
    async () => new Response(null, { status: 503 }),
  ]) {
    const failed = await fetchOne(blueprints, { fetch, retryDelayMs: 0, timeoutMs: 500 });
    const [merged] = mergeResults({ feeds: [previous] }, [failed]);
    assert.equal(merged.ok, false);
    assert.equal(merged.retained, true);
    assert.deepEqual(merged.items, [good]);
    assert.deepEqual(forumItems([merged]).map(i => i.url), [good.url]);
    const [next] = mergeResults({ feeds: [merged] }, [failed]);
    assert.equal(next.lastOkAt, previous.lastOkAt);
    assert.deepEqual(next.items, [good]);
    const rss = { ...previous, intake: "rss" };
    assert.deepEqual(mergeResults({ feeds: [rss] }, [failed])[0].items, []);
    assert.deepEqual(forumItems([rss]), []);
  }
  for (const fetch of [
    async () => new Response(null, { status: 404 }),
    async () => new Response("<html>blocked</html>"),
    async () => Response.json({ topic_list: {} }),
    async () => listing([]),
  ]) {
    const fresh = await fetchOne(blueprints, { fetch, timeoutMs: 500 });
    const [merged] = mergeResults({ feeds: [previous] }, [fresh]);
    assert.equal(merged.retained, false);
    assert.deepEqual(merged.items, []);
  }
});

test("the shelf ages out old stored posts, including from cached HTML, and sorts across categories", async () => {
  const guides = catalog.feeds.find(f => f.name.endsWith("Community Guides"));
  const feeds = await refreshFeeds([blueprints, guides], {
    timeoutMs: 500, staggerMs: 0,
    fetch: async url => url.includes("/53/") ? listing([{ title: "A blueprint", created_at: daysAgo(20) }])
      : listing([{ id: 56, category_id: 51, title: "A guide", created_at: daysAgo(2) }]),
  });
  assert.deepEqual(forumItems(feeds).map(i => i.title), ["A guide", "A blueprint"]);
  const html = renderFeedsPage(catalog, { feeds });
  assert.match(html, /A guide[\s\S]*A blueprint/);
  feeds[0].items[0].date = daysAgo(31);
  const stored = { feeds };
  const loaded = await loadFeeds({ SUBSCRIBERS: { get: key => key === FEEDS_HTML_KEY ? html : stored } }, catalog);
  assert.equal(loaded.html, "");
  assert.deepEqual(forumItems(feeds).map(i => i.title), ["A guide"]);
  assert.doesNotMatch(renderFeedsPage(catalog, stored), /A blueprint/);
});

test("site placeholder filtering preserves real artwork on the same hosts", () => {
  for (const url of [
    "https://www.home-assistant.io/images/blog/2026-release.png",
    "https://contributors.home-assistant.io/og/blog/a-guide.png",
    "https://esphome.io/images/sensor/og.webp",
    "https://forum.proxmox.com/attachments/proxmox-logo-rack.jpg",
    "https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg",
  ]) assert.equal(safeImageUrl(url), url);
});

test("default share images and brand assets are generic on any publisher", () => {
  for (const file of ["og-default.png", "default-og.jpg", "default-social.png", "social-card.webp",
    "share-image.png", "default-share-image.jpg", "site-logo-dark.png", "wordmark.png"]) {
    assert.equal(safeImageUrl("https://localsmarthomeguide.com/" + file + "?w=800"), "", file);
  }
});

test("article-specific share cards survive while site defaults are rejected", () => {
  for (const name of ["og-image.png", "social-card.jpg", "share-image.png"]) {
    const article = "https://example.org/posts/a-new-device/" + name;
    assert.equal(safeImageUrl(article), article);
    for (const folder of ["", "assets/images/", "static/"]) {
      assert.equal(safeImageUrl("https://example.org/" + folder + name), "");
    }
  }
  for (const name of ["default-image.jpg", "fallback.png", "placeholder-card.png", "og-default.png"]) {
    assert.equal(safeImageUrl("https://example.org/posts/device/" + name), "");
  }
});

test("missing or malformed feed collections prepare as empty snapshots", () => {
  for (const value of [null, undefined, { feeds: {} }, { imagesFiltered: true, feeds: "bad" }]) {
    assert.deepEqual(prepareAggregate(value).feeds, []);
  }
});

test("syndicated titles and tracking links represent one story until another uses its art", () => {
  const image = "https://example.org/posts/open-standards/og-image.png";
  const title = "Open standards in 2026: A year of great progress";
  const items = [
    { title: "Yearly update", url: "https://www.openhomefoundation.org/report/?utm_medium=feed&fbclid=1#intro", image },
    { title: title.toUpperCase(), url: "https://openhomefoundation.org/report", image },
    { title: title.replace(":", ""), url: "https://esphome.io/report/", image },
  ];
  const prepare = () => prepareAggregate({ feeds: [{ name: "Example", items }] }).feeds[0].items;
  assert.ok(prepare().every(item => item.image === image));
  items.push({ title: "New episode", url: "https://esphome.io/report/?episode=2", image });
  assert.ok(prepare().every(item => !item.image));
});

test("forum, shelf and release items do not suppress a real article image", () => {
  const image = "https://example.org/sensor.jpg";
  const article = { title: "Building a sensor", url: "https://example.org/build", image, topic: "diy" };
  const feeds = [{ name: "DIY", items: [article] }];
  for (const props of [{ priority: "low" }, { intake: "discourse" }, { feed_url: "https://github.com/a/b/releases.atom" }, { topic: "shelf" }]) {
    const n = feeds.length;
    feeds.push({ name: "Publisher " + n, ...props, items: [
      { image, title: "Update " + n, url: "https://example.org/" + n, topic: props.topic },
    ] });
  }
  const prepared = prepareAggregate({ feeds });
  assert.equal(prepared.feeds[0].items[0].image, image);
  assert.equal(prepared.page.groups.find(g => g.id === "diy").items[0].image, image);
});

test("default and fallback in article slugs do not imply generic artwork", () => {
  for (const file of [
    "automation-modes-why-the-default-isnt-your-friend.jpg",
    "home-assistant-default-dashboard.png",
    "esphome-fallback-ap.jpg",
    "openwrt-lte-fallback.png",
    "using-a-placeholder-in-templates.webp",
  ]) {
    const url = "https://example.org/images/" + file;
    assert.equal(safeImageUrl(url), url);
  }
  for (const file of ["default.png", "fallback.jpg", "placeholder.webp", "fallback-image.png",
    "placeholder-og.jpg", "social-default.webp", "site-share-placeholder.png"]) {
    assert.equal(safeImageUrl("https://example.org/images/" + file), "", file);
  }
});

test("a prepared topic name cannot hide a forum source during image filtering", () => {
  const image = "https://example.org/device.jpg";
  const items = [
    { title: "Device guide", url: "https://example.org/guide", source: "OHF Daily", image },
    { title: "My setup", url: "https://example.org/setup", source: "Home Assistant Community", image },
  ];
  const group = { id: "home-assistant", name: "Home Assistant", items };
  const filtered = filterStoryImages({ page: { groups: [group] } });
  assert.equal(filtered.page.groups[0].items[0].image, image);
});
