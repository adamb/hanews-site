import { onRequestGet as confirm } from "../functions/confirm.js";
import { onRequestGet as unsubscribe } from "../functions/unsubscribe.js";
import { masthead, mastheadAssets, footer } from "../functions/_masthead.js";
import { signup, signupAssets } from "../functions/_signup.js";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { guideMetadata, briefHeadline } from "./guide-metadata.mjs";
import { statSync, existsSync, readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { featured, recentBriefs } from "../data/guides.mjs";
import { renderHome } from "../functions/_home.js";
import { esc } from "../functions/_feeds.js";

const root = new URL("../", import.meta.url);
const archive = readFileSync(new URL("explainers.html", root), "utf8");

test("committed guide catalog and archive are current", () => {
  execFileSync(process.execPath, ["scripts/build-guides.mjs", "--check"], { cwd: root });
});

test("the archive reaches every article, original section and dated brief", () => {
  const excluded = new Set(["index.html", "explainers.html", "404.html", "_probe.html", "advertise.html", "about.html"]);
  const pages = readdirSync(root).filter(name => name.endsWith(".html") && !excluded.has(name));
  for (const name of pages) {
    assert.ok(archive.includes(`href="/${name.slice(0, -5)}"`), name);
  }
  const briefs = pages.filter(name => name.startsWith("brief-")).sort().reverse();
  assert.deepEqual(Array.from(archive.matchAll(/href="\/(brief-[\d-]+)"/g), m => m[1] + ".html"), briefs);
  assert.match(archive, /id="briefs"/);
  assert.doesNotMatch(archive, /\son\w+=/i);
});

test("featured selection spans six topics and uses distinct local artwork", () => {
  assert.equal(featured.length, 12);
  assert.equal(new Set(featured.map(g => g.slug)).size, featured.length);
  const topics = new Set(featured.map(g => g.topic));
  assert.equal(topics.size, 6);
  for (const topic of topics) assert.equal(featured.filter(g => g.topic === topic).length, 2);
  assert.ok(!featured.some(g => /zbt-2|zigbee|z-wave/.test(g.slug)));
  const images = featured.map(g => g.image).filter(Boolean);
  assert.ok(images.length >= 7);
  assert.equal(new Set(images).size, images.length);
  for (const image of images) {
    assert.match(image, /^\/images\/[\w/-]+\.\w+$/);
    assert.ok(existsSync(new URL("." + image, root)));
  }
});

test("Home links to the guides with and without news", () => {
  const feed = { name: "Example", items: [{ title: "How to test", topic: "diy", url: "https://example.org" }] };
  for (const feeds of [[], [feed]]) {
    const html = renderHome({ feeds });
    if (feeds.length) assert.match(html, /href="#our-guides">.*Our Guides/);
    assert.doesNotMatch(html.split("</header>")[0], /Our Guides/);
    assert.equal(html.split('id="our-guides"').length, 2);
    const section = html.split('id="our-guides"')[1].split("</section>")[0];
    assert.match(section, /href="\/explainers">Browse all guides/);
    assert.match(section, /href="\/explainers#briefs">Brief archive/);
    assert.doesNotMatch(section, /zigbee|z-wave|\son\w+=/i);
    assert.equal((section.match(/class="guide"/g) || []).length, 12);
    assert.doesNotMatch(section, /guide-track|carousel/);
    for (const brief of recentBriefs) {
      assert.ok(section.includes(esc(brief.title)));
      assert.ok(section.includes(`href="/${brief.slug}"`));
    }
    for (const guide of featured) {
      assert.ok(section.includes(`href="/${guide.slug}"`));
      for (const field of ["topic", "label", "summary"]) assert.ok(section.includes(esc(guide[field])));
      if (guide.image) assert.ok(section.includes(`src="${guide.image}"`));
    }
  }
});

test("archive shares the inline subscription form and preserves links, thumbnails and headlines", () => {
  const home = renderHome({ feeds: [] });
  assert.ok(archive.includes(home.match(/<section id="subscribe">.*?<\/section>/s)[0]));
  assert.match(archive, /src="\/subscribe.js"/);
  assert.match(archive, /challenges.cloudflare.com\/turnstile/);
  assert.match(archive, /href="#subscribe"/);
  assert.ok(archive.includes('href="https://github.com/adamb/hanews"'));
  assert.ok(archive.includes('<img src="/images/'));
  assert.ok(recentBriefs.length >= 2 && recentBriefs.length <= 3);
  for (const brief of recentBriefs) {
    assert.ok(archive.includes(esc(brief.title)));
    assert.ok(archive.includes(brief.date));
  }
});

test("guide metadata supports reordered attributes, quoted content and HTML entities", () => {
  const meta = guideMetadata(`<title>DIY &#x26; smart homes &mdash; HA News</title>
    <meta content='Meter &ldquo;A&rdquo; &#8211; 5 &gt; 2' NAME = "Description">
    <meta content="images/a.png" property='og:image'>
    <img alt='example' src='images/b.jpg'>`, "sample.html");
  assert.deepEqual(meta, { title: "DIY & smart homes", description: "Meter “A” – 5 > 2",
    images: ["images/a.png", "images/b.jpg"] });
  assert.throws(() => guideMetadata("", "bad.html"), /bad.html:.*title/);
  assert.throws(() => guideMetadata("<title>Test</title>", "bad.html"), /bad.html:.*description/);
  assert.throws(() => briefHeadline("", "brief.html"), /brief.html:.*headline/);
});

test("archive thumbnails skip animated and large originals", () => {
  for (const [, src] of archive.matchAll(/<img src="([^"]+)"/g)) {
    assert.doesNotMatch(src, /\.gif$/i);
    assert.ok(statSync(new URL("." + src, root)).size <= 350 * 1024, src);
  }
});

test("mobile guide selection starts with artwork and covers each topic before expansion", () => {
  assert.ok(featured[0].image);
  assert.equal(new Set(featured.slice(0, 6).map(g => g.topic)).size, 6);
  const html = renderHome({ feeds: [] });
  assert.match(html, /hidden>Show all 12 guides/);
  assert.doesNotMatch(html, /class="guide-grid limited"/);
});

test("static pages have no layout links and the archive shares the home header", () => {
  for (const name of readdirSync(root).filter(name => name.endsWith(".html"))) {
    const html = readFileSync(new URL(name, root), "utf8");
    assert.doesNotMatch(html, /href=["'](?:https?:\/\/hanews\.org)?\/v[123](?:["'/?#])|class="switch"/i, name);
  }
  assert.match(archive, /<nav id="sections".*href="\/feeds">Feeds.*<\/nav>/s);
});

test("home and archive load the same versioned styles and script", () => {
  const assets = html => Array.from(html.matchAll(/(?:href|src)="\/(home\.css|guides\.css|home\.js)\?v=([^"]+)"/g), m => m[0]);
  const home = assets(renderHome({ feeds: [] }));
  assert.equal(home.length, 3);
  assert.deepEqual(assets(archive), home);
});

test("every public content page shares the editorial masthead and inline signup", () => {
  // Pages Functions serves / in place of the old static index. _probe is a host check.
  const pages = readdirSync(root).filter(name => name.endsWith(".html") &&
    !["index.html", "_probe.html"].includes(name));
  for (const name of ["/", ...pages]) {
    const html = name === "/" ? renderHome({ feeds: [] }) : readFileSync(new URL(name, root), "utf8");
    const isArchive = name === "explainers.html";
    for (const part of [mastheadAssets, masthead(isArchive), signupAssets, signup()]) {
      assert.ok(html.includes(part), name);
    }
    assert.match(html, /<body class="magazine\b/, name);
    assert.equal(html.split('id="subscribe"').length, 2, name);
    assert.doesNotMatch(html, /signup-trigger|signup-modal|sectionnav|href="\/?styles\.css"/, name);
    if (!isArchive) assert.ok(html.includes(footer()), name);
    if (name !== "/" && !isArchive) {
      const revision = html.match(/home\.css\?v=([^"]+)/)[1];
      assert.ok(html.includes(`href="/content.css?v=${revision}"`), name);
      assert.equal(html.match(/<table\b/g)?.length, html.match(/class="table-scroll"/g)?.length, name);
    }
    const calls = html.match(/class="rail-sub\b/g) || [];
    assert.equal((html.match(/href="#subscribe">Get the briefing<\/a>/g) || []).length, calls.length, name);
  }
});

test("subscriber responses share the layout without analytics on personal URLs", async () => {
  for (const handler of [confirm, unsubscribe]) {
    const response = await handler({ request: new Request("https://hanews.org/") });
    assert.equal(response.status, 400);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(response.headers.get("x-robots-tag"), "noindex, nofollow");
    const html = await response.text();
    assert.ok(html.includes(masthead(false, "/")));
    assert.ok(html.includes(footer()));
    assert.match(html, /href="\/#subscribe"/);
    assert.match(html, /src="\/home\.js\?v=/);
    assert.match(html, /href="\/content\.css\?v=/);
    assert.doesNotMatch(html, /ga\.js|styles\.css/);
  }
});

test("only the front page ends with guides and briefs, after the single signup", () => {
  const items = Array.from({ length: 15 }, (_, i) => ({
    title: "Story " + i, url: "https://example.org/" + i,
  }));
  const snapshot = {
    feeds: [{
      name: "Home Assistant Community: Blueprints Exchange", ok: true, intake: "discourse",
      feed_url: "https://community.home-assistant.io/c/blueprints-exchange/53.rss",
      items: [{ title: "Blueprint", date: new Date().toISOString(), category_id: 53,
        like_count: 8, url: "https://community.home-assistant.io/t/42" }],
    }],
    page: {
      groups: [{ id: "diy", items }],
      videos: [{ title: "Clip", url: "https://youtu.be/abcdefghijk" }],
      shelf: [{ title: "Patch", url: "https://example.org/patch" }],
    },
  };
  for (const data of [snapshot, { feeds: [] }]) {
    for (const topic of ["", "diy", "videos", "energy", "community", "unknown"]) {
      const html = renderHome(data, topic);
      assert.ok(html.includes(masthead()));
      assert.equal(html.split(signup()).length, 2);
      const filtered = topic === "videos" || (topic === "diy" && data === snapshot);
      if (filtered) {
        assert.ok(html.includes('href="/#our-guides">Our Guides</a>'));
        assert.doesNotMatch(html, /id="our-guides"|data-guide=|Past briefs/);
        assert.match(html.split(signup())[1], /^\s*<\/main>/);
      } else {
        assert.ok(html.includes('href="#our-guides">Our Guides</a>'));
        assert.match(html, /id="subscribe".*id="our-guides".*Past briefs.*<\/section>\s*<\/main>/s);
        if (topic) assert.equal(html, renderHome(data));
      }
      if (data === snapshot) {
        const end = html.indexOf('id="subscribe"');
        assert.match(html.slice(0, end), /Release notes &amp; industry.*Patch.*From the forums.*Blueprint/s);
        assert.ok(html.lastIndexOf("</article>") < end);
      }
      if (data !== snapshot) assert.match(html, topic === "videos" ? /No videos are available/ : /Stories are updating/);
      else if (topic === "videos") assert.match(html, /<h3>Clip<\/h3>/);
      else {
        assert.equal(html.match(/class="grid"/g)?.length, 1);
        assert.equal(html.match(/data-topic="diy"/g)?.length, items.length);
      }
    }
  }
});

test("static listings keep guide promotions out of the news", () => {
  const read = name => readFileSync(new URL(name + ".html", root), "utf8");
  for (const name of ["ha", "devices", "energy", "matter", "esphome"]) {
    assert.doesNotMatch(read(name), /class="evergreen"|class="meta">Explainer|id="our-guides"/);
  }
  const [news, guides] = read("index").split('id="our-guides"');
  assert.match(news, /Full brief.*class="rail-sub"/s);
  assert.doesNotMatch(news, /class="secondary"|Guide:|Explainer:/);
  assert.match(guides, /class="secondary".*More guides.*<\/section>\s*<\/main>/s);
});
