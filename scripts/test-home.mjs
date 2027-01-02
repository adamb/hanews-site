// node --test scripts/test-home.mjs
import test from "node:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import assert from "node:assert/strict";
import { onRequest } from "../functions/index.js";
import { renderHome } from "../functions/_home.js";
import { prepareAggregate, renderFeedsPage, SHORT_CACHE } from "../functions/_feeds.js";

const story = {
  title: 'How to fix <script> & "lights"', source: "<source>",
  excerpt: "<img src=x>", url: "https://example.org/?a=1&b=2",
  image: "https://example.org/photo?a=1&b=2",
};
const aggregate = {
  feeds: [{ ok: true }],
  page: {
    groups: [
      { id: "home-assistant", items: [
        { ...story, image: "http://example.org/insecure", url: "http://example.org/other", title: "Other" },
        story, story, { ...story, image: "", url: "javascript:alert(1)", title: "Bad" },
      ] },
      { id: "diy", items: [{ ...story, image: "", url: "https://example.org/diy", title: "Build this" }] },
      { id: "community", items: [] },
    ],
    shelf: [{ ...story, image: "", url: "https://example.org/shelf", title: "Patch" }],
  },
};
for (const version of [1, 2, 3]) {
  test(`/v${version} permanently redirects without reading KV`, async () => {
    const { onRequest } = await import(`../functions/v${version}.js`);
    for (const query of ["", "?topic=diy"]) {
      const request = new Request(`https://hanews.org/v${version}${query}`);
      const response = await onRequest({ request });
      assert.equal(response.status, 301);
      assert.equal(response.headers.get("Location"), "https://hanews.org/" + query);
    }
  });
}

test("home reads only prepared KV and escapes stories", async () => {
  const reads = [];
  const env = { SUBSCRIBERS: { get(key) { reads.push(key); return aggregate; } } };
  const response = await onRequest({ env, request: new Request("https://hanews.org/") });
  assert.deepEqual(reads, ["feeds:aggregate"]);
  assert.equal(response.headers.get("Cache-Control"), "public, max-age=180, s-maxage=1800, stale-while-revalidate=3600");
  const html = await response.text();
  assert.match(html, /&lt;script&gt; &amp; &quot;lights&quot;/);
  assert.match(html, /&lt;source&gt;/);
  assert.match(html, /a=1&amp;b=2/);
  assert.doesNotMatch(html, /javascript:|insecure|<img src=x>|From the community/);
  assert.match(html, /<img src="https:\/\/example.org\/photo[^"]*" alt="" loading="eager"/);
  assert.match(html, /<details class="shelf">.*Patch/s);
  assert.match(html, /action="\/subscribe" method="post"/);
  assert.match(html, /<script src="\/ga.js" defer><\/script>/);
});

test("root defaults to the magazine and supports unavailable KV, HEAD and method errors", async () => {
  const call = method => onRequest({ request: new Request("https://hanews.org/", { method }) });
  const response = await call("GET");
  assert.equal(response.headers.get("Cache-Control"), SHORT_CACHE);
  assert.match(await response.text(), /class="magazine".*Stories are updating/s);
  assert.equal((await call("HEAD")).body, null);
  assert.equal((await call("POST")).status, 405);
});
test("topic links filter without JS and keep other topics reachable", () => {
  const html = renderHome(aggregate, "diy");
  assert.match(html, /Build this/);
  assert.match(html, /href="\?topic=home-assistant"/);
  assert.doesNotMatch(html, /How to fix/);
});
test("raw feeds keep low priority stories in the shelf", () => {
  const html = renderHome({ feeds: [
    { name: "Low", priority: "low", items: [story] },
    { name: "Main", items: [{ title: "Build this", url: "https://example.org/diy" }] },
  ] });
  assert.match(html, /Build this.*<details class="shelf">.*How to fix/s);
});

test("cover, side and tile stories without photos are text-only with or without a filter", () => {
  const items = Array.from({ length: 7 }, (_, i) => ({
    title: "Story " + i, source: "OHF Daily", url: "https://example.org/" + i,
  }));
  const snapshot = { page: { groups: [{ id: "home-assistant", items }] } };
  for (const topic of ["", "home-assistant"]) {
    const html = renderHome(snapshot, topic);
    assert.doesNotMatch(html, /class="photo"/);
    for (const style of ["cover", "side", "tile"]) assert.ok(html.includes('class="story ' + style + '"'));
    assert.equal(html.match(/OHF Daily/g).length, items.length);
  }
});

test("tiny and broken story images remove the entire photo wrapper", () => {
  const removed = [];
  const listeners = {};
  const image = complete => ({
    complete, naturalWidth: 1, naturalHeight: 1,
    closest(selector) { assert.equal(selector, ".photo"); return { remove: () => removed.push(complete) }; },
    addEventListener(type, listener) { listeners[type] = listener; },
  });
  runHomeScript({ ".photo img, .guide-art img, .directory img": [image(true), image(false)] });
  listeners.error();
  assert.deepEqual(removed, [true, false]);
});

test("home has a theme control and section links in the header and footer", () => {
  const html = renderHome(aggregate);
  assert.doesNotMatch(html, /class="switch"|href="\/v[123]|>V[123]</);
  const header = html.split("</header>")[0];
  assert.match(header, /aria-expanded="false" aria-controls="sections"/);
  assert.match(header, /<nav id="sections"/);
  assert.match(html, /<button type="button" hidden id="theme" aria-label="Dark mode">/);
  const footer = html.split("<footer")[1];
  for (const path of ["/about", "/advertise", "/explainers", "/feeds"]) {
    assert.ok(header.includes(`href="${path}"`));
    assert.ok(footer.includes(`href="${path}"`));
  }
});

function requestHome(data, method = "get", path = "/") {
  return onRequest({
    request: { url: "https://hanews.org" + path, method },
    env: { SUBSCRIBERS: { get: () => data } },
  });
}

test("empty and failed renders use short browser and edge caches", async () => {
  for (const data of [
    { feeds: [{ ok: true, items: [] }] },
    { feeds: [{ ok: true }], page: { groups: [null, { items: {} }] } },
    { get page() { throw new Error("broken snapshot"); } },
  ]) {
    const res = await requestHome(data);
    assert.equal(res.headers.get("Cache-Control"), SHORT_CACHE);
    assert.equal(res.headers.get("CDN-Cache-Control"), SHORT_CACHE);
    assert.match(await res.text(), /Stories are updating/);
  }
  assert.equal((await requestHome(aggregate, "head")).body, null);
});

test("a failed snapshot preserves the requested topic and guide destination", async () => {
  const broken = { get page() { throw new Error("broken snapshot"); } };
  for (const snapshot of [null, broken]) {
    for (const topic of ["diy", "videos"]) {
      const response = await requestHome(snapshot, "get", "/?topic=" + topic);
      const html = await response.text();
      assert.equal(response.headers.get("Cache-Control"), SHORT_CACHE);
      assert.ok(html.includes('href="/#our-guides">Our Guides'));
      assert.doesNotMatch(html, /id="our-guides"|Past briefs/);
    }
  }
});

test("invalid groups do not discard healthy stories and All stories returns to root", async () => {
  const page = { groups: [null, { items: {} }, ...aggregate.page.groups] };
  const html = await (await requestHome({ page }, "get", "/?topic=diy")).text();
  assert.match(html, /Build this/);
  assert.ok(html.includes(`href="/" data-filter=""`));
});

test("server timestamps are stable and image handling is external", () => {
  const data = { feeds: [{ name: "News", items: [{ ...story, date: "2026-12-30T15:00:00Z", topic: "diy" }] }] };
  const html = renderHome(data);
  assert.match(html, /<time datetime="2026-12-30T15:00:00.000Z">Dec 30, 11:00 AM AST<\/time>/);
  assert.match(html, /loading="eager" fetchpriority="high"/);
  assert.doesNotMatch(html, /onerror=|onload=|href="\?"|\.html"/);
  assert.match(html, /<header>.*href="\/explainers">Guides.*<\/header>/s);
});

test("major Home Assistant releases stay visible even if placed on the shelf", () => {
  const html = renderHome({ page: { groups: [], shelf: [
    { ...story, title: "Home Assistant 2026.11 Release Notes" },
  ] } });
  assert.match(html, /data-topic="home-assistant".*2026.11 Release Notes/s);
  assert.doesNotMatch(html, /Stories are updating/);
});

test("sort before limiting, and prefer fresh guides to stale generic art", () => {
  const items = Array.from({ length: 40 }, (_, i) => ({
    ...story, title: "News " + i, url: story.url + i, topic: "diy",
    date: new Date(2026, 0, i + 1).toISOString(), image: "https://avatars.githubusercontent.com/test.png",
  }));
  items.push({ title: "How to repair a sensor", url: story.url, topic: "diy", date: "2026-04-01", image: "" });
  const html = renderHome({ feeds: [{ name: "News", items }] });
  assert.equal(html.match(/<h3>(.*?)<\/h3>/)[1], "How to repair a sensor");
  assert.match(html, /News 39/);
  assert.doesNotMatch(html, /News 0</);
});

const homeScript = readFileSync(new URL("../home.js", import.meta.url), "utf8");

function runHomeScript(elements, hash = "") {
  const listeners = {};
  const document = {
    querySelector: selector => elements[selector],
    querySelectorAll: selector => elements[selector] || [],
    addEventListener(type, listener) { listeners[type] = listener; },
  };
  const location = { hash, protocol: "https:", replace(url) { this.url = url; } };
  runInNewContext(homeScript, { document, location });
  return { listeners, location };
}

test("menu survives WebKit blur and padding taps, closes on outside focus and Escape", () => {
  const menu = {
    addEventListener(type, listener) { this[type] = listener; },
    getAttribute(name) { return this[name]; },
    setAttribute(name, value) { this[name] = String(value); },
    contains: target => target === menu,
    focus() { this.focused = true; },
  };
  const link = { closest: () => link };
  const nav = { contains: target => target === nav || target === link, closest: () => null };
  const { listeners } = runHomeScript({ "#menu": menu, "#sections": nav });
  const expanded = () => menu["aria-expanded"];
  menu.click();
  listeners.focusout?.({ target: menu, relatedTarget: null });
  listeners.pointerdown({ target: nav });
  listeners.click({ target: nav });
  listeners.focusin({ target: link });
  assert.equal(expanded(), "true");
  listeners.click({ target: link });
  assert.equal(expanded(), "false");
  menu.click();
  listeners.focusin({ target: { id: "theme" } });
  assert.equal(expanded(), "false");
  menu.click();
  listeners.pointerdown({ target: {} });
  assert.equal(expanded(), "false");
  menu.click();
  listeners.keydown({ key: "Escape" });
  assert.equal(expanded(), "false");
  assert.equal(menu.focused, true);
});

test("legacy topic fragments select the matching filter and leave normal anchors alone", () => {
  const filters = { "[data-filter]": [{ dataset: { filter: "diy" }, href: "/?topic=diy" }] };
  assert.equal(runHomeScript(filters, "#diy").location.url, "/?topic=diy");
  assert.equal(runHomeScript(filters, "#our-guides").location.url, undefined);
});

test("forum logos and avatars are omitted and cannot outrank article photos", () => {
  const placeholders = [
    "https://community-assets.home-assistant.io/original/4X/5/0/e/50e585faea85010ebb16d3d466f071ef90ec1393.png",
    "https://community-assets.home-assistant.io/original/4X/c/6/b/c6b150b91322bbf7137c5124594bff3f5de0a3e4.png",
    "https://forum.openwrt.org/uploads/default/original/3X/2/9/2965b316403db302c535cae40139e8c49bbad6e3.png?v=2",
    "https://example.org/user_avatar/person/96/4.png",
    "https://www.home-assistant.io/images/default-social.png",
    "https://contributors.home-assistant.io/og/blog.png",
    "https://esphome.io/images/og.webp?v=1",
    "https://forum.proxmox.com/styles/uix/images/Proxmox-logo-stacked-white-background-1200.png",
  ];
  const items = [...placeholders, ...Array.from({ length: 5 }, (_, i) => "https://example.org/" + i + "-photo.jpg")].map((image, i) => ({
    title: i < placeholders.length ? "How to fix " + i : "Article " + i, image, url: "https://example.org/" + i,
    source: "Author " + i, date: "2026-12-30",
  }));
  const snapshot = { page: { groups: [{ id: "diy", name: "DIY", items }] } };
  const html = renderHome(snapshot);
  const spread = html.slice(html.indexOf('class="spread"'), html.indexOf('<h2 class="rule">More in '));
  assert.equal(spread.match(/photo\.jpg/g)?.length, 5);
  assert.doesNotMatch(spread, /How to fix/);
  assert.match(html, /Author 0/);
  for (const page of [html, renderFeedsPage({}, snapshot)]) {
    for (const image of placeholders) assert.ok(!page.includes(image));
  }
});

test("raw and prepared snapshots keep forum posts out of every story slot and topic view", () => {
  const forum = {
    name: "Home Assistant Community: Blueprints Exchange", ok: true, intake: "discourse",
    feed_url: "https://community.home-assistant.io/c/blueprints-exchange/53.rss",
    items: [
      { title: "Vetted blueprint", date: new Date().toISOString(), category_id: 53, like_count: 8, url: "https://community.home-assistant.io/t/42" },
      { title: "Unvetted blueprint", url: "https://community.home-assistant.io/t/43" },
    ],
  };
  const articles = Array.from({ length: 8 }, (_, i) => ({
    title: "Article " + i, url: "https://example.org/" + i, topic: "diy", source: "Publisher " + i,
  }));
  const feeds = [
    forum, { name: "Publisher", items: articles },
    { name: "Home Assistant Community: ESPHome", items: [{ title: "Divide string", url: "https://example.org/44" }] },
    { name: "r/homeassistant", items: [{ title: "Reddit question", url: "https://www.reddit.com/r/homeassistant/comments/45/" }] },
  ];
  const old = { feeds, page: {
    groups: [
      null,
      { id: "diy", name: "DIY", items: feeds.flatMap(f => f.items.map(i => ({ ...i, source: f.name }))) },
      { id: "community", items: [{ title: "Reddit question", url: "https://example.org/old" }] },
    ],
    shelf: [{ title: "Home Assistant 2026.12 question", url: "https://community.home-assistant.io/t/46" }],
  } };
  for (const snapshot of [{ feeds }, prepareAggregate({ feeds }), old]) {
    for (const page of [renderHome(snapshot), renderHome(snapshot, "diy"), renderFeedsPage({}, snapshot)]) {
      const shelf = page.match(/<details class="(?:feed-)?shelf"><summary>From the forums[\s\S]*?<\/details>/)?.[0];
      assert.match(shelf, /Vetted blueprint/);
      assert.doesNotMatch(page.replace(shelf, ""), /Vetted blueprint/);
      assert.doesNotMatch(page, /Unvetted blueprint|Divide string|Reddit question|2026\.12 question/);
      assert.match(page, /Article 0/);
    }
    assert.match(renderHome(snapshot, "diy"), /Top stories[\s\S]*More in DIY/);
  }
});

test("shared art is removed before grouping and from old KV, preserving distinct video thumbnails", () => {
  const images = [
    "https://img.transistorcdn.com/show.jpg?w=500&id=3",
    "https://IMG.transistorcdn.com/show.jpg?id=3&w=800#large",
    "https://localsmarthomeguide.com/og-default.png",
    "https://i.ytimg.com/vi/first/hqdefault.jpg",
    "https://i.ytimg.com/vi/second/hqdefault.jpg",
    "https://img.transistorcdn.com/show.jpg?id=4",
  ];
  const feeds = images.map((image, i) => ({
    name: "Publisher " + i, items: [{ image, title: "Story number " + i,
      url: "https://example.org/article/" + i, topic: i === 1 ? "diy" : "home-assistant" }],
  }));
  const prepared = prepareAggregate({ feeds });
  assert.deepEqual(prepared.feeds.map(feed => feed.items[0].image), ["", "", "", ...images.slice(3)]);
  const old = { feeds, page: { groups: prepared.page.groups.map(group => ({
    ...group, items: feeds.flatMap(feed => feed.items).filter(item => item.topic === group.id),
  })) } };
  for (const snapshot of [old, prepared]) {
    for (const html of [renderHome(snapshot), renderFeedsPage({}, snapshot)]) {
      assert.doesNotMatch(html, /og-default|id=3|class="ph"/);
      for (const image of images.slice(3)) assert.ok(html.includes(image));
      for (const [card] of html.matchAll(/<article class="story[^>]*>[\s\S]*?<\/article>/g)) {
        const i = Number(card.match(/Story number (\d)/)[1]);
        assert.ok(card.includes('href="' + feeds[i].items[0].url + '"'));
        if (i < 3) assert.doesNotMatch(card, /<img|class="(?:picture|photo)"/);
        else assert.ok(card.includes('src="' + images[i] + '"'));
      }
    }
  }
});
