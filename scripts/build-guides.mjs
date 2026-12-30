// Run node scripts/build-guides.mjs after adding a guide or daily brief.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { signup } from "../functions/_signup.js";
import { esc } from "../functions/_feeds.js";

const root = new URL("../", import.meta.url);
const sections = ["ha", "matter", "esphome", "devices", "energy"];
const skip = new Set(["404", "about", "advertise", "index", "explainers", ...sections]);
const topics = {
  "Home Assistant": /^(home-assistant-|aqara-|ring-)/,
  "Networking & OpenWrt": /^(openwrt|travel-router|wifi-)/,
  "Matter & Thread": /^(matter-|article-thread|explainer-matter|thread-|zbt-)/,
  "ESPHome & DIY": /^(esp32-|article-esphome|explainer-esphome|lorawan-|meshtastic-|water-tank)/,
  "Buying guides": /^best-/,
  Energy: /^(home-energy-|shelly-)/,
  "Zigbee & Z-Wave": /^(zigbee-|z-wave-)/,
};

// Short homepage headlines and summaries. The archive keeps the full metadata.
const picks = {
  "openwrt-iot-vlan": ["An IoT VLAN on OpenWrt", "Separate smart devices and keep discovery working."],
  "home-assistant-green-vs-raspberry-pi": ["Home Assistant Green vs Raspberry Pi", "Compare setup, power use and upgrades."],
  "thread-border-router": ["Do you need a Thread border router?", "Check whether you already own one."],
  "best-water-leak-sensor": ["Choosing a water leak sensor", "Pair a sensor and automate the shutoff valve."],
  "water-tank-level-sensor": ["A tank gauge with ESPHome", "Measure water levels with an ultrasonic probe."],
  "home-energy-monitor": ["Whole-home energy monitors", "Compare local meters and cloud options."],
  "travel-router-openwrt": ["OpenWrt travel routers", "Take your VPN onto hotel Wi-Fi."],
  "home-assistant-dashboard": ["Build your first dashboard", "Organize rooms, views and controls."],
  "matter-controller": ["What is a Matter controller?", "Find the right hub for your ecosystem."],
  "best-mesh-wifi-system": ["Mesh Wi-Fi for a smart home", "Choose wired or wireless backhaul."],
  "meshtastic-vs-meshcore": ["Meshtastic vs MeshCore", "Choose a LoRa mesh for off-grid texting."],
  "shelly-home-assistant": ["Shelly relays and power meters", "Pick a metering relay and connect it locally."],
};

function plain(value) {
  const entities = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " " };
  return value.replace(/&(amp|quot|apos|lt|gt|nbsp|#\d+);/g, (_, key) =>
    entities[key] ?? String.fromCodePoint(Number(key.slice(1)))).replace(/\s+/g, " ").trim();
}

function readGuide(slug) {
  const html = readFileSync(new URL(slug + ".html", root), "utf8");
  const title = plain(html.match(/<title>(.*?)<\/title>/is)[1]).replace(/ — HA News$/, "");
  const description = plain(html.match(/<meta name="description" content="([^"]+)"/i)[1]);
  const topic = Object.keys(topics).find(name => topics[name].test(slug));
  if (!topic) throw new Error("Assign a topic for " + slug);
  const candidates = [
    html.match(/<meta property="og:image" content="([^"]+)"/i)?.[1],
    ...Array.from(html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/gi), m => m[1]),
  ];
  if (slug === "shelly-home-assistant") candidates.unshift("images/shelly-1pm-gen4.jpg");
  const image = candidates.filter(Boolean).map(src => src.replace(/^(?:https:\/\/hanews\.org)?\/?/, ""))
    .find(src => /^images\/[\w/-]+\.(?:jpe?g|png|webp|gif)$/i.test(src) && existsSync(new URL(src, root)));
  return { slug, topic, title, description, image: image ? "/" + image : "" };
}

const slugs = readdirSync(root).filter(file => /^[a-z0-9-]+\.html$/.test(file)).sort().map(file => file.slice(0, -5));
const briefs = slugs.filter(slug => /^brief-\d{4}-\d{2}-\d{2}$/.test(slug)).reverse();
// Brief page titles repeat the date. Use the lead headline instead.
const editions = briefs.map(slug => {
  const html = readFileSync(new URL(slug + ".html", root), "utf8");
  const title = plain(html.match(/<h2\b[^>]*>(.*?)<\/h2>/is)[1].replace(/<[^>]+>/g, ""));
  const date = new Date(slug.slice(6)).toLocaleDateString("en-US", { timeZone: "UTC", dateStyle: "medium" });
  return { slug, date, title };
});
const recent = editions.filter(b => !/zigbee|z-wave|zwave/i.test(b.title)).slice(0, 2);
const guides = slugs.filter(slug => !skip.has(slug) && !briefs.includes(slug)).map(readGuide);
const featured = Object.entries(picks).map(([slug, [label, summary]]) => {
  const guide = guides.find(item => item.slug === slug);
  if (!guide) throw new Error("Missing featured guide " + slug);
  return { ...guide, label, summary };
});

const anchor = name => name.toLowerCase().replace(/[^a-z]+/g, "-");
const index = Object.keys(topics).map(name => {
  const entries = guides.filter(g => g.topic === name);
  return `<section id="${esc(anchor(name))}"><h2 class="rule">${esc(name)} <small>${entries.length}</small></h2>
<div class="directory">${entries.map(g => `
<a href="/${esc(g.slug)}">${g.image ? `<img src="${esc(g.image)}" alt="" loading="lazy" decoding="async">` : ""}<div><h3>${esc(g.title)}</h3><p>${esc(g.description)}</p></div></a>`).join("")}
</div></section>`;
}).join("\n");

const archive = `<!doctype html>
<!-- Generated by scripts/build-guides.mjs -->
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Our Guides and Past Briefs — HA News</title>
<meta name="description" content="Practical guides to Home Assistant, OpenWrt, Matter, ESPHome and energy monitoring, plus the HA News brief archive.">
<link rel="canonical" href="https://hanews.org/explainers">
<link rel="stylesheet" href="/home.css"><link rel="stylesheet" href="/guides.css">
<script src="/ga.js" defer></script><script src="/home.js" defer></script>
<script src="/subscribe.js" defer></script>
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
</head><body class="v1 archive">
<a class="skip" href="#main">Skip to guides</a>
<header><div class="wrap mast"><h1><a href="/"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 11 12 2l10 9v10H2Z M12 21V11m0 6-5-5m5 4 5-5"/></svg>HA News</a></h1>
<a class="extra" href="/feeds">Feeds</a><a class="extra" href="/about">About</a>
<button type="button" hidden id="theme" aria-label="Dark mode"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 2v20A10 10 0 0 0 12 2"/></svg></button>
<a class="primary" href="#subscribe">Subscribe</a></div></header>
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
  if (process.argv.includes("--check")) {
    if (readFileSync(url, "utf8") !== content) throw new Error("Regenerate " + file);
  } else writeFileSync(url, content);
}
output("data/guides.mjs", "// Generated by scripts/build-guides.mjs\nexport const featured = " + JSON.stringify(featured, null, 2) + ";\nexport const recentBriefs = " + JSON.stringify(recent, null, 2) + ";\n");
output("explainers.html", archive);
console.log(`${guides.length} guides, ${featured.length} featured, ${briefs.length} briefs`);
