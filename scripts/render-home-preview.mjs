// node scripts/render-home-preview.mjs feeds-aggregate.json /tmp/ha-preview
import { readFile, mkdir, writeFile, copyFile } from "node:fs/promises";
import { featured } from "../data/guides.mjs";
import { dirname } from "node:path";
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
for (const file of ["home.css", "guides.css", "home.js", "subscribe.js"]) {
  await copyFile(new URL("../" + file, import.meta.url), target + "/" + file);
}
for (const { image } of featured) {
  if (!image) continue;
  await mkdir(dirname(target + image), { recursive: true });
  await copyFile(new URL(".." + image, import.meta.url), target + image);
}
function localize(html) {
  return html
    .replace(/<script src="(?:\/ga.js|https:\/\/challenges.cloudflare.com[^"]+)"[^>]*><\/script>/g, "")
    .replace(/href="\/(home|guides)\.css"/g, 'href="$1.css"')
    .replaceAll('href="/explainers', 'href="explainers.html')
    .replaceAll('src="/images/', 'src="images/')
    .replace(/src="\/(home|subscribe)\.js"/g, 'src="$1.js"')
    .replace(/href="\/v([123])"/g, 'href="v$1.html"')
    .replaceAll('href="/#', 'href="v1.html#')
    .replaceAll('href="/"', 'href="v1.html"')
    .replaceAll('href="/', 'href="https://hanews.org/');
}
const archive = await readFile(new URL("../explainers.html", import.meta.url), "utf8");
await writeFile(target + "/explainers.html", localize(archive));

async function writePreview(version, topic = "") {
  const filename = id => "v" + version + (id ? "-" + id : "") + ".html";
  const html = localize(renderHome(data, version, topic))
    .replace(/href="\?(?:topic=([a-z-]+))?"/g, (_, id) => 'href="' + filename(id) + '"');
  await writeFile(target + "/" + filename(topic), html);
  if (!topic) {
    for (const [, id] of html.matchAll(/data-filter="([a-z-]+)"/g)) await writePreview(version, id);
  }
}
for (const version of [1, 2, 3]) await writePreview(version);
