import { runInNewContext } from "node:vm";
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

for (const version of [1, 2, 3]) {
  test(`V${version} links to the guides with and without news`, () => {
    const feed = { name: "Example", items: [{ title: "How to test", topic: "diy", url: "https://example.org" }] };
    for (const feeds of [[], [feed]]) {
      const html = renderHome({ feeds }, version);
      if (feeds.length && version !== 2) assert.match(html, /href="#our-guides">.*Our Guides/);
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
}

test("archive shares the inline subscription form and preserves links, thumbnails and headlines", () => {
  const home = renderHome({ feeds: [] }, 1);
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

test("V3 keeps guides between highlights and the search workspace", () => {
  const items = Array.from({ length: 12 }, (_, i) => ({
    topic: "diy", title: "Story " + i, url: "https://example.org/" + i,
  }));
  const html = renderHome({ feeds: [{ name: "Test", items }] }, 3);
  const [before, after] = html.split('id="our-guides"');
  assert.match(before, /class="highlights"/);
  assert.match(after, /class="workspace"/);
  assert.doesNotMatch(before, /class="results"/);
  assert.match(after, /class="story row"/);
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
  const html = renderHome({ feeds: [] }, 1);
  assert.match(html, /hidden>Show all 12 guides/);
  assert.doesNotMatch(html, /class="guide-grid limited"/);
});

test("search on cached V3 pages without guides never inserts a missing node", () => {
  let update;
  const input = { value: "", addEventListener: (_, listener) => { update = listener; } };
  const row = {
    textContent: "Thermostat", dataset: { topic: "energy" }, hasAttribute: () => false,
    after: () => assert.fail("Unexpected insertion after a search result"),
  };
  const elements = {
    ".search": { querySelector: () => input },
    ".results h2": {},
    "#empty": { after: () => assert.fail("Unexpected insertion after the empty state") },
  };
  const document = {
    querySelector: selector => elements[selector] ?? null,
    querySelectorAll: selector => selector === ".row" ? [row] : [],
  };
  runInNewContext(readFileSync(new URL("home.js", root), "utf8"), {
    document, window: { addEventListener() {} },
  });
  assert.equal(row.hidden, false);
  input.value = "camera";
  update();
  assert.equal(row.hidden, true);
  assert.equal(elements["#empty"].hidden, false);
});
