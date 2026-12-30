import { masthead } from "./_masthead.js";
import { industry, practical } from "./_editorial.js";
import { signup } from "./_signup.js";
import { featured, recentBriefs } from "../data/guides.mjs";
import {
  SHORT_CACHE, esc, finish, formatAst, isLowPriority, methodNotAllowed,
  prepareFeedItems, readFeedsKv, safeImageUrl,
} from "./_feeds.js";
import { classifyItem, TOPIC_GROUPS } from "./feed-topics.js";

const topics = new Map(TOPIC_GROUPS.map(({ id, name }) => [id, name]));
const monthlyRelease = /\bHome Assistant(?: Core)? 20\d{2}\.\d{1,2}(?:\.0)?(?![\d.])/i;

function storyUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch { /* Ignore malformed links. */ }
  return "";
}

// The refresh job already deduplicates and limits the page groups. Older KV
// snapshots may only have feeds. Walk those once, without rebuilding /feeds.
function collect(aggregate) {
  const buckets = new Map([...topics.keys(), "shelf"].map(id => [id, []]));
  const seen = new Set();
  function add(item, topic, source) {
    if (!item?.title || !buckets.has(topic)) return;
    const title = String(item.title).trim();
    if (monthlyRelease.test(title)) topic = "home-assistant";
    else if (industry.test(title) || /releases\.atom/.test(item.feed_url)) topic = "shelf";
    const bucket = buckets.get(topic);
    if (!title) return;
    const url = storyUrl(item.url);
    if (!url || seen.has(url)) return;
    seen.add(url);
    bucket.push({
      title, url, topic, source: String(source || new URL(url).hostname),
      image: safeImageUrl(item.image), excerpt: String(item.excerpt || ""),
      date: Date.parse(item.date) || 0,
    });
  }
  if (Array.isArray(aggregate.page?.groups)) {
    for (const group of aggregate.page.groups) {
      if (!group || !Array.isArray(group.items)) continue;
      for (const item of group.items) add(item, group.id, item?.source);
    }
    if (Array.isArray(aggregate.page.shelf)) {
      for (const item of aggregate.page.shelf) add(item, "shelf", item?.source);
    }
  } else {
    for (const feed of aggregate.feeds || []) {
      if (!Array.isArray(feed?.items)) continue;
      const low = isLowPriority(feed) || /releases\.atom/.test(feed.feed_url);
      for (const item of prepareFeedItems({ ...feed, items: feed.items.filter(Boolean) })) {
        add(item, low ? "shelf" : item.topic || classifyItem(item, feed), feed.name);
      }
    }
  }
  const newest = (a, b) => b.date - a.date;
  const groups = TOPIC_GROUPS.map(group => ({
    ...group, items: buckets.get(group.id).sort(newest).slice(0, 16),
  })).filter(group => group.items.length);
  const stories = groups.flatMap(group => group.items).sort(newest);
  return { groups, stories, shelf: buckets.get("shelf").sort(newest).slice(0, 18) };
}

function highlights(stories, count) {
  const latest = stories[0]?.date || 0;
  const genericArt = /forum\.openwrt\.org|avatars\.githubusercontent|opengraph\.githubassets|\/emoji\/|daily-og\./i;
  const score = item => (practical.test(item.title) ? 24 : 0)
    + (item.topic === "home-assistant" ? 12 : 0)
    + (item.image && !genericArt.test(item.image) ? 48 : 0)
    - (item.topic === "community" ? 24 : 0) - (latest - item.date) / 3600000;
  const ranked = stories.slice().sort((a, b) => score(b) - score(a));
  const mixed = stories.some(item => item.topic !== stories[0].topic);
  const picks = [];
  for (const item of ranked) {
    if (picks.some(p => (mixed && p.topic === item.topic) || p.source === item.source)) continue;
    picks.push(item);
    if (picks.length === count) return picks;
  }
  return picks.concat(ranked.filter(item => !picks.includes(item))).slice(0, count);
}

const paths = {
  home: "M2 11 12 2l10 9v10H2Z M12 21V11m0 6-5-5m5 4 5-5",
  "matter-thread": "M12 3v9l-8 5m8-5 8 5M5 8l7-5 7 5M4 12v5l5 4m6 0 5-4v-5",
  networking: "M2 8q10-9 20 0M5 12q7-7 14 0M8 16q4-4 8 0M12 20h.1",
  energy: "M14 2 4 14h7l-1 8 10-12h-7z",
  diy: "M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3",
  buying: "M3 3h9l10 10-9 9L3 12zM8 8h.1",
};
function icon(key) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[key] || paths.home}"/></svg>`;
}

function sourceInitials(source) {
  const words = source.trim().replace(/^(?:youtube:\s*|r\/)/i, "").replace(/([\p{Ll}\d])(\p{Lu})/gu, "$1 $2")
    .match(/[\p{L}\d]+/gu) || [];
  const names = words.filter(word => !/^(the|for|and|of|in|to)$/i.test(word));
  const [first, second] = names.length ? names : words;
  return (second ? first[0] + second[0] : (first || "HA").slice(0, 2)).toUpperCase();
}

function picture(item, eager) {
  const initials = sourceInitials(item.source);
  return `<span class="photo" aria-hidden="true"><span>${esc(initials)}</span>${item.image ?
    `<img src="${esc(item.image)}" alt="" loading="${eager ? "eager" : "lazy"}" ${eager ? 'fetchpriority="high" ' : ""}decoding="async" referrerpolicy="no-referrer">` : ""}</span>`;
}

function stamp(ms) {
  if (!ms) return "";
  const iso = new Date(ms).toISOString();
  return `<time datetime="${esc(iso)}">${esc(formatAst(iso, false))}</time>`;
}

function card(item, style, eager = false) {
  const { title, source, topic, excerpt, url } = item;
  const label = topics.get(topic);
  return `<article class="story ${style}" data-topic="${esc(topic)}">
    <a href="${esc(url)}" target="_blank" rel="noopener noreferrer">
      ${style === "note" ? "" : picture(item, eager)}
      <div class="copy">
        ${label ? `<span class="tag">${esc(label)}</span>` : ""}
        <h3>${esc(title)}</h3>
        ${excerpt && style === "cover" ? `<p>${esc(excerpt)}</p>` : ""}
        <div class="meta"><span>${esc(source)}</span>${stamp(item.date)}</div>
      </div>
    </a></article>`;
}

function filters(data, selected) {
  return `<nav class="filters" aria-label="Filter stories"><a href="#our-guides">Our Guides</a>
    <a href="/" data-filter="" ${selected ? "" : 'aria-current="true"'}>All stories</a>
    ${data.groups.map(({ id, name }) => `<a href="?topic=${esc(id)}" data-filter="${esc(id)}" ${selected === id ? 'aria-current="true"' : ""}>${esc(name)}</a>`).join("")}</nav>`;
}

const guideIcons = {
  "Networking & OpenWrt": "networking", "Home Assistant": "home",
  "Matter & Thread": "matter-thread", "Buying guides": "buying",
  "ESPHome & DIY": "diy", Energy: "energy",
};
const ourGuides = `<section id="our-guides" aria-labelledby="guides-title">
  <div class="guide-heading">
    <h2 id="guides-title">Our Guides</h2>
    <a href="/explainers">Browse all guides →</a>
  </div>
  <p>Practical guides written by HA News to help you choose, install and fix smart home gear.</p>
  <div class="guide-filters" role="group" aria-label="Filter guides" hidden>
    ${["", ...Object.keys(guideIcons)].map(topic =>
      `<button type="button" data-guide-filter="${esc(topic)}" aria-pressed="${!topic}">${esc(topic || "All guides")}</button>`).join("")}
  </div>
  <div class="guide-grid" id="guide-grid">${featured.map(g => `
    <a class="guide" data-guide="${esc(g.topic)}" href="/${esc(g.slug)}">
      <span class="guide-art" aria-hidden="true">${icon(guideIcons[g.topic])}${g.image ?
        `<img src="${esc(g.image)}" alt="" loading="lazy" decoding="async">` : ""}</span>
      <span class="tag">${esc(g.topic)}</span>
      <h3>${esc(g.label)}</h3>
      <p>${esc(g.summary)}</p>
    </a>`).join("")}
  </div>
  <button type="button" class="guide-more" aria-controls="guide-grid" aria-expanded="false" hidden>Show all ${featured.length} guides</button>
  <div class="past">
    <div class="guide-heading"><h3>Past briefs</h3><a href="/explainers#briefs">Brief archive →</a></div>
    <div>${recentBriefs.map(b => `<a href="/${esc(b.slug)}"><small>${esc(b.date)}</small>${esc(b.title)}</a>`).join("")}</div>
  </div>
</section>`;

function magazine(data, selected, stories) {
  const [lead, ...rail] = highlights(stories, 5);
  const rest = stories.filter(item => item !== lead && !rail.includes(item));
  const grid = items => items.length ? `<div class="grid">${items.map(i => card(i, "tile")).join("")}</div>` : "";
  return `${filters(data, selected)}
    <div class="spread">${card(lead, "cover", true)}
    ${rail.length ? `<section><h2 class="rule">Top stories</h2>${rail.map(i => card(i, "side")).join("")}</section>` : ""}</div>
    ${ourGuides}
    ${rest.length ? `<h2 class="rule">More in ${esc(topics.get(selected) || "smart home")}</h2>` : ""}
    ${grid(rest.slice(0, 6))}${signup()}${grid(rest.slice(6))}`;
}

export function renderHome(aggregate, filter = "", data = collect(aggregate)) {
  const group = data.groups.find(g => g.id === filter);
  const selected = group?.id || "";
  const stories = group?.items || data.stories;
  const updated = Date.parse(aggregate.refreshedAt) ?
    `<span class="updated">Updated ${esc(formatAst(aggregate.refreshedAt, false))}</span>` : "";
  const content = !stories.length ? `<h2>Stories are updating</h2><p>Check back soon or browse our <a href="/explainers">guides</a>.</p>${ourGuides}${signup()}`
    : magazine(data, selected, stories);
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>HA News — Smart home news and practical guides</title>
<meta name="description" content="Follow Home Assistant, Matter, home networking and DIY projects with practical guides, fixes and buying advice.">
<link rel="canonical" href="https://hanews.org/">
<link rel="stylesheet" href="/home.css">
<link rel="stylesheet" href="/guides.css">
<script src="/ga.js" defer></script>
<script src="/home.js" defer></script>
<script src="/subscribe.js" defer></script>
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
</head><body class="magazine">
<a class="skip" href="#main">Skip to stories</a>
${masthead()}
<main id="main" class="wrap">${content}
${data.shelf.length ? `<details class="shelf"><summary>Release notes &amp; industry <small>${data.shelf.length}</small></summary>${data.shelf.map(i => card(i, "note")).join("")}</details>` : ""}
</main><footer class="wrap"><a href="/">hanews.org</a>${updated}<a href="/explainers">Guides</a><a href="/about">About</a><a href="/advertise">Advertise</a><a href="/feeds">All feeds</a></footer>
</body></html>`;
}

const HOME_CACHE = "public, max-age=180, s-maxage=1800, stale-while-revalidate=3600";

export async function home({ env, request }) {
  const method = request.method.toUpperCase();
  if (!["GET", "HEAD"].includes(method)) return methodNotAllowed();
  const respond = (html, populated) => finish({ method }, html, "text/html; charset=utf-8",
    populated ? HOME_CACHE : SHORT_CACHE, populated ? "kv" : "empty");
  try {
    const url = new URL(request.url);
    const aggregate = await readFeedsKv(env) || { feeds: [] };
    const data = collect(aggregate);
    const html = method === "HEAD" ? "" : renderHome(aggregate, url.searchParams.get("topic"), data);
    return respond(html, data.stories.length > 0);
  } catch {
    console.warn("Home feed unavailable");
    return respond(renderHome({ feeds: [] }), false);
  }
}
