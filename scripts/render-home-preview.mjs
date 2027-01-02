// node scripts/render-home-preview.mjs feeds-aggregate.json /tmp/ha-preview
import { pathToFileURL } from "node:url";
import { readFile, mkdir, writeFile, copyFile } from "node:fs/promises";
import { dirname } from "node:path";
import { renderHome } from "../functions/_home.js";

// Test discovery runs this file without arguments. A spawned CLI can inherit the test environment.
const discovered = process.env.NODE_TEST_CONTEXT && process.argv.length === 2;
if (!discovered && process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await main();

async function main() {
  const [, , input, target] = process.argv;
  if (!input || !target) throw new Error("Expected an aggregate or feeds.json path and output directory");
  const data = JSON.parse(await readFile(input, "utf8"));
  if (!Array.isArray(data.feeds)) {
    if (!Array.isArray(data.categories)) throw new Error("Unrecognized feed JSON");
    // The public endpoint omits images. Keep any supplied by a local fixture.
    data.feeds = data.categories.flatMap(category =>
      ["items", "release_notes"].flatMap(key => (category[key] || []).map(item => ({
        name: item.source, category: category.name, items: [item],
        priority: key === "release_notes" ? "low" : "normal",
      }))));
  }
  await mkdir(target, { recursive: true });
  const icons = ["favicon.ico", "favicon.svg", "apple-touch-icon.png", "icon-192.png", "icon-512.png"];
  for (const file of ["home.css", "guides.css", "home.js", "subscribe.js", ...icons]) {
    await copyFile(new URL("../" + file, import.meta.url), target + "/" + file);
  }
  const manifest = JSON.parse(await readFile(new URL("../site.webmanifest", import.meta.url), "utf8"));
  for (const icon of manifest.icons) icon.src = icon.src.replace(/^\//, "");
  await writeFile(target + "/site.webmanifest", JSON.stringify(manifest));
  const archive = await readFile(new URL("../explainers.html", import.meta.url), "utf8");
  for (const [, image] of archive.matchAll(/<img src="(\/images\/[\w/.-]+)"/g)) {
    await mkdir(dirname(target + image), { recursive: true });
    await copyFile(new URL(".." + image, import.meta.url), target + image);
  }
  function localize(html) {
    for (const file of [...icons, "site.webmanifest"]) html = html.replaceAll('href="/' + file, 'href="' + file);
    return html
      .replace(/<script src="(?:\/ga.js|https:\/\/challenges.cloudflare.com[^"]+)"[^>]*><\/script>/g, "")
      .replace(/href="\/((?:home|guides)\.css[^"]*)"/g, 'href="$1"')
      .replaceAll('href="/explainers', 'href="explainers.html')
      .replaceAll('src="/images/', 'src="images/')
      .replace(/src="\/((?:home|subscribe)\.js[^"]*)"/g, 'src="$1"')
      .replaceAll('href="/#', 'href="index.html#')
      .replaceAll('href="/"', 'href="index.html"')
      .replaceAll('href="/', 'href="https://hanews.org/');
  }
  await writeFile(target + "/explainers.html", localize(archive));

  async function writePreview(topic = "") {
    const filename = id => "index" + (id ? "-" + id : "") + ".html";
    const html = localize(renderHome(data, topic))
      .replace(/href="\?(?:topic=([a-z-]+))?"/g, (_, id) => 'href="' + filename(id) + '"');
    await writeFile(target + "/" + filename(topic), html);
    if (!topic) {
      for (const [, id] of html.matchAll(/data-filter="([a-z-]+)"/g)) await writePreview(id);
    }
  }
  await writePreview();
}
