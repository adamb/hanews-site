// node scripts/render-home-preview.mjs feeds-aggregate.json /tmp/ha-preview
import { readFile, mkdir, writeFile, copyFile } from "node:fs/promises";
import { renderHome } from "../functions/_home.js";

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
for (const file of ["home.css", "home.js", "subscribe.js"]) {
  await copyFile(new URL("../" + file, import.meta.url), target + "/" + file);
}
async function writePreview(version, topic = "") {
  const filename = id => "v" + version + (id ? "-" + id : "") + ".html";
  const html = renderHome(data, version, topic)
    .replace(/href="\?(?:topic=([a-z-]+))?"/g, (_, id) => 'href="' + filename(id) + '"')
    .replace(/<script src="(?:\/ga.js|https:\/\/challenges.cloudflare.com[^"]+)"[^>]*><\/script>/g, "")
    .replaceAll('href="/home.css"', 'href="home.css"')
    .replace(/src="\/(home|subscribe)\.js"/g, 'src="$1.js"')
    .replace(/href="\/v([123])"/g, 'href="v$1.html"')
    .replaceAll('href="/"', 'href="v1.html"')
    .replaceAll('href="/', 'href="https://hanews.org/');
  await writeFile(target + "/" + filename(topic), html);
  if (!topic) {
    for (const [, id] of html.matchAll(/data-filter="([a-z-]+)"/g)) await writePreview(version, id);
  }
}
for (const version of [1, 2, 3]) await writePreview(version);
