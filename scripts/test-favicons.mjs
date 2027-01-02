import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { faviconLinks } from "../functions/_favicons.js";
import { renderFeedsLayout } from "../functions/_feeds-layout.js";
import { placeholderAggregate, renderFeedsPage } from "../functions/_feeds.js";
import { renderHome } from "../functions/_home.js";
import { icon } from "../functions/_icons.js";
import { previewDraft } from "../functions/_newsletter.js";
import { dashboardResponse, loginResponse } from "../functions/admin/_lib.js";
import { onRequestGet as confirm } from "../functions/confirm.js";
import { onRequestGet as unsubscribe } from "../functions/unsubscribe.js";

const root = new URL("../", import.meta.url);
const read = file => readFileSync(new URL(file, root), "utf8");

function check(html, page) {
  const head = html.match(/<head>([\s\S]*?)<\/head>/i)?.[1];
  const links = head?.match(/<link rel="(?:icon|apple-touch-icon|manifest)"[^>]*>/g);
  assert.deepEqual(links, faviconLinks.split("\n"), page);
}

test("static pages use the shared icons", () => {
  for (const file of readdirSync(root).filter(file => file.endsWith(".html"))) {
    check(read(file), file);
  }
});

test("dynamic pages and old Worker documents get one current set of icons", async () => {
  const catalog = JSON.parse(read("data/feeds.json"));
  const aggregate = placeholderAggregate(catalog);
  for (const topic of ["", "energy", "videos"]) check(renderHome(aggregate, topic), "/" + topic);
  const stored = renderFeedsPage(catalog, aggregate);
  check(stored, "feed fallback");
  for (const links of ["", faviconLinks, '<link rel="icon" href="/old.ico">']) {
    check(renderFeedsLayout(catalog, aggregate, stored.replace(faviconLinks, links)), "/feeds");
  }
  const context = { request: new Request("https://hanews.org/"), env: {} };
  for (const response of [await confirm(context), await unsubscribe(context), loginResponse({}),
    await dashboardResponse({ SUBSCRIBERS: { async get() { return null; } } }), await previewDraft({})]) {
    check(await response.text(), "subscriber or admin page");
  }
});

test("versioned icon assets exist and match the header artwork and declared sizes", () => {
  const urls = Array.from(faviconLinks.matchAll(/href="([^"]+)"/g), match => match[1]);
  assert.deepEqual(urls.map(url => url.split("?")[0]),
    ["/favicon.ico", "/favicon.svg", "/apple-touch-icon.png", "/site.webmanifest"]);
  const manifest = JSON.parse(read("site.webmanifest"));
  assert.deepEqual(manifest.icons.map(i => i.sizes), ["192x192", "512x512"]);
  assert.ok(manifest.icons.every(icon => icon.purpose === "any maskable"));
  for (const url of [...urls, ...manifest.icons.map(i => i.src)]) {
    assert.match(url, /^\/[\w.-]+\?v=\w+$/);
    const data = readFileSync(new URL("." + url, root));
    assert.ok(data.length);
    if (url.includes(".png")) {
      const size = Number(url.match(/icon-(\d+)/)?.[1] || 180);
      assert.deepEqual([data.readUInt32BE(16), data.readUInt32BE(20)], [size, size]);
    }
  }
  const ico = readFileSync(new URL("favicon.ico", root));
  assert.equal(ico.readUInt16LE(4), 3);
  for (const [index, size] of [16, 32, 48].entries()) {
    const entry = 6 + index * 16;
    const dib = ico.readUInt32LE(entry + 12);
    assert.equal(ico[entry], size);
    assert.equal(ico.readUInt32LE(dib), 40); // BITMAPINFOHEADER
    assert.equal(ico.readUInt32LE(dib + 4), size);
    assert.equal(ico.readUInt32LE(dib + 8), size * 2); // Image plus transparency mask
    assert.equal(ico.readUInt16LE(dib + 14), 32);
  }
  assert.ok(read("favicon.svg").includes(icon("home").match(/d="M[^"]+"/)[0]));
});
