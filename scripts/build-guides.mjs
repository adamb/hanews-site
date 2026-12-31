// Run node scripts/build-guides.mjs after adding a guide or daily brief.
import { contentStyle, footer, masthead, mastheadAssets } from "../functions/_masthead.js";
import { guideMetadata, briefHeadline } from "./guide-metadata.mjs";
import { statSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { signup, signupAssets } from "../functions/_signup.js";
import { esc } from "../functions/_feeds.js";

const root = new URL("../", import.meta.url);
const sections = ["ha", "matter", "esphome", "devices", "energy"];
const skip = new Set(["404", "about", "advertise", "index", "explainers", ...sections]);
const topics = {
  "Home Assistant": /^(home-assistant-|aqara-|ring-)/,
  "Networking & OpenWrt": /^(openwrt|travel-router|wifi-)/,
  "Matter & Thread": /^(matter-|article-thread|explainer-matter|thread-|zbt-)/,
  "ESPHome & DIY": /^(esp32-|article-esphome|explainer-esphome|lorawan-|meshtastic-|water-tank)/,
  "Buying guides": /^best-(?!home-energy-monitor$)/,
  Energy: /^(home-energy-|best-home-energy-|shelly-)/,
  "Zigbee & Z-Wave": /^(zigbee-|z-wave-)/,
};

// Short homepage headlines and summaries. The archive keeps the full metadata.
const picks = {
  "home-assistant-green-vs-raspberry-pi": ["Home Assistant Green vs Raspberry Pi", "Compare setup and power use."],
  "openwrt-iot-vlan": ["An IoT VLAN on OpenWrt", "Isolate IoT devices safely."],
  "thread-border-router": ["Do you need a Thread border router?", "See if you already own one."],
  "best-water-leak-sensor": ["Choosing a water leak sensor", "Thread and Matter picks, plus long range."],
  "water-tank-level-sensor": ["A tank gauge with ESPHome", "Track water levels with sound."],
  "best-home-energy-monitor": ["Circuit-level energy monitoring", "See which circuit uses what."],
  "travel-router-openwrt": ["OpenWrt travel routers", "Take your VPN onto hotel Wi-Fi."],
  "home-assistant-dashboard": ["Build your first dashboard", "Organize rooms and controls."],
  "matter-controller": ["What is a Matter controller?", "Pick a compatible hub."],
  "best-mesh-wifi-system": ["Mesh Wi-Fi for a smart home", "Choose wired or wireless backhaul."],
  "meshtastic-vs-meshcore": ["Meshtastic vs MeshCore", "Text off-grid with LoRa."],
  "shelly-home-assistant": ["Shelly relays and power meters", "Connect a metering relay."],
};

function readGuide(slug) {
  const file = slug + ".html";
  const html = readFileSync(new URL(file, root), "utf8");
  const { title, description, images: candidates } = guideMetadata(html, file);
  const topic = Object.keys(topics).find(name => topics[name].test(slug));
  if (!topic) throw new Error(file + ": assign a topic in scripts/build-guides.mjs");
  if (slug === "shelly-home-assistant") candidates.unshift("images/shelly-1pm-gen4.jpg");
  const image = candidates.filter(Boolean).map(src => src.replace(/^(?:https:\/\/hanews\.org)?\/?/, ""))
    .find(src => /^images\/[\w/-]+\.(?:jpe?g|png|webp)$/i.test(src)
      && statSync(new URL(src, root), { throwIfNoEntry: false })?.size <= 350 * 1024);
  return { slug, topic, title, description, skippedImage: !!candidates.length && !image, image: image ? "/" + image : "" };
}

const slugs = readdirSync(root).filter(file => /^[a-z0-9-]+\.html$/.test(file)).sort().map(file => file.slice(0, -5));
const briefs = slugs.filter(slug => /^brief-\d{4}-\d{2}-\d{2}$/.test(slug)).reverse();
// Brief page titles repeat the date. Use the lead headline instead.
const editions = briefs.map(slug => {
  const html = readFileSync(new URL(slug + ".html", root), "utf8");
  const title = briefHeadline(html, slug + ".html");
  const date = new Date(slug.slice(6)).toLocaleDateString("en-US", { timeZone: "UTC", dateStyle: "medium" });
  return { slug, date, title };
});
const recent = editions.filter(b => !/zigbee|z-wave|zwave/i.test(b.title)).slice(0, 2);
const guides = slugs.filter(slug => !skip.has(slug) && !briefs.includes(slug)).map(readGuide);
const featured = Object.entries(picks).map(([slug, [label, summary]]) => {
  const guide = guides.find(item => item.slug === slug);
  if (!guide) throw new Error(slug + ".html: missing featured guide");
  return { slug, topic: guide.topic, title: guide.title, description: guide.description, image: guide.image, label, summary };
});

const anchor = name => name.toLowerCase().replace(/[^a-z]+/g, "-");
function thumbnail(guide) {
  if (guide.image) return `<img src="${esc(guide.image)}" alt="" loading="lazy" decoding="async">`;
  if (!guide.skippedImage) return "";
  return '<span class="guide-art" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 11 12 3l9 8v10H3Z M9 21v-8h6v8"/></svg></span>';
}
const index = Object.keys(topics).map(name => {
  const entries = guides.filter(g => g.topic === name);
  return `<section id="${esc(anchor(name))}"><h2 class="rule">${esc(name)} <small>${entries.length}</small></h2>
<div class="directory">${entries.map(g => `
<a href="/${esc(g.slug)}">${thumbnail(g)}<div><h3>${esc(g.title)}</h3><p>${esc(g.description)}</p></div></a>`).join("")}
</div></section>`;
}).join("\n");

const archive = `<!doctype html>
<!-- Generated by scripts/build-guides.mjs -->
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Our Guides and Past Briefs — HA News</title>
<meta name="description" content="Practical guides to Home Assistant, OpenWrt, Matter, ESPHome and energy monitoring, plus the HA News brief archive.">
<link rel="canonical" href="https://hanews.org/explainers">
${mastheadAssets}
${signupAssets}
</head><body class="magazine archive">
<a class="skip" href="#main">Skip to guides</a>
${masthead(true)}
<main id="main" class="wrap">
<div class="library-title"><h2>Our Guides</h2><a href="#briefs">Past briefs ↓</a></div>
<p>Explore HA News tutorials, hardware comparisons and fixes for a locally controlled smart home.</p>
<nav class="filters" aria-label="Guide topics">${Object.keys(topics).map(name => `<a href="#${esc(anchor(name))}">${esc(name)}</a>`).join("")}</nav>
${index}
${signup()}
<section id="briefs"><h2 class="rule">Past briefs <small>${briefs.length}</small></h2>
<div class="brief-list">${editions.map(b =>
  `<a href="/${esc(b.slug)}"><small>${esc(b.date)}</small>${esc(b.title)}</a>`).join("\n")}</div></section>
<nav class="sections" aria-label="Original topic pages">Topic pages ${sections.map((slug, i) =>
    `<a href="/${esc(slug)}">${["Home Assistant","Matter","ESPHome","Devices","Energy"][i]}</a>`).join("")}</nav>
</main><footer class="wrap"><a href="/">hanews.org</a><a href="/about">About</a><a href="/advertise">Advertise</a><a href="/feeds">All feeds</a><a href="https://github.com/adamb/hanews">GitHub</a><a href="#main">Back to top ↑</a></footer>
</body></html>
`;

function output(file, content) {
  const url = new URL(file, root);
  if (process.argv.includes("--check") || (process.env.NODE_TEST_CONTEXT && process.argv.length === 2)) {
    if (readFileSync(url, "utf8") !== content) throw new Error("Regenerate " + file);
  } else writeFileSync(url, content);
}
// Keep authored metadata and page content in the published HTML. Regenerate
// only the surrounding layout, without parsing or reserializing article markup.
function contentPage(slug) {
  const file = slug + ".html";
  const html = readFileSync(new URL(file, root), "utf8");
  const head = html.match(/^.*?<!-- Shared assets -->/s)?.[0];
  const content = html.match(/<!-- Page content -->.*?<!-- End page content -->/s)?.[0];
  if (!head || !content || !head.includes("<title>") || !content.includes("<h1")) {
    throw new Error(file + ": copy a current page template (see HANDOFF.md). Put <title> before <!-- Shared assets --> and the article including <h1> between <!-- Page content --> and <!-- End page content -->.");
  }
  // Keep native table layout and give each comparison its own scroll area.
  const article = content.replace(/(?<!<div class="table-scroll">)(<table\b.*?<\/table>)/gs,
    '<div class="table-scroll">$1</div>');
  return `${head}
${mastheadAssets}
${contentStyle}
${signupAssets}
</head>
<body class="magazine">
<a class="skip" href="#main">Skip to content</a>
${masthead()}
<main id="main" class="wrap">
<div class="prose">
${article}
</div>
${signup()}
</main>
${footer()}
</body>
</html>
`;
}

// The homepage is rendered by functions/index.js. The archive has its own template.
for (const slug of slugs) {
  if (slug !== "index" && slug !== "explainers") output(slug + ".html", contentPage(slug));
}
output("data/guides.mjs", "// Generated by scripts/build-guides.mjs\nexport const featured = " + JSON.stringify(featured, null, 2) + ";\nexport const recentBriefs = " + JSON.stringify(recent, null, 2) + ";\n");
output("explainers.html", archive);
console.log(`${guides.length} guides, ${featured.length} featured, ${briefs.length} briefs`);
