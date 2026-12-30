import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { featured } from "../data/guides.mjs";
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
  assert.ok(featured.length >= 8 && featured.length <= 12);
  assert.equal(new Set(featured.map(g => g.slug)).size, featured.length);
  assert.equal(new Set(featured.map(g => g.topic)).size, 6);
  const images = featured.map(g => g.image).filter(Boolean);
  assert.ok(images.length >= 8);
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
      assert.match(html, /href="#our-guides">Our Guides/);
      assert.equal(html.split('id="our-guides"').length, 2);
      const section = html.split('id="our-guides"')[1].split("</section>")[0];
      assert.match(section, /href="\/explainers">Browse all guides/);
      assert.match(section, /href="\/explainers#briefs">Past briefs/);
      assert.doesNotMatch(section, /zigbee|z-wave|\son\w+=/i);
      for (const guide of featured) {
        assert.ok(section.includes(`href="/${guide.slug}"`));
        for (const field of ["topic", "title", "summary"]) assert.ok(section.includes(esc(guide[field])));
        if (guide.image) assert.ok(section.includes(`src="${guide.image}"`));
      }
    }
  });
}
