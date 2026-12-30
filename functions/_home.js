import { signup } from "./_signup.js";
import { featured, recentBriefs } from "../data/guides.mjs";
import {
  SHORT_CACHE, esc, finish, formatAst, isLowPriority, methodNotAllowed,
  prepareFeedItems, readFeedsKv, safeImageUrl,
} from "./_feeds.js";
import { classifyItem, TOPIC_GROUPS } from "./feed-topics.js";

const topics = new Map(TOPIC_GROUPS.map(({ id, name }) => [id, name]));
const practical = /\b(how to|fix|build|setup|set up|guide|tips?|ways|workarounds?|review|best|worth|repair|install|avoid|upgrade|restore|troubleshoot|reflash)\b/i;
const monthlyRelease = /\bHome Assistant(?: Core)? 20\d{2}\.\d{1,2}(?:\.0)?(?![\d.])/i;
const industry = /\b(year in review|release (notes|party)|changelog|earnings|funding round|acquisition|press release|market report|firmware release)\b|^v?\d+\.\d+\.\d+\b/i;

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
  mail: "M2 5h20v14H2z M2 6l10 8L22 6",
  arrow: "M5 19 19 5M6 5h13v13",
  theme: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 2v20A10 10 0 0 0 12 2",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6",
  pulse: "M1 12h5l4-9 4 18 4-9h5",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  "matter-thread": "M12 3v9l-8 5m8-5 8 5M5 8l7-5 7 5M4 12v5l5 4m6 0 5-4v-5",
  networking: "M2 8q10-9 20 0M5 12q7-7 14 0M8 16q4-4 8 0M12 20h.1",
  cameras: "M2 6h14v12H2zM16 10l6-3v10l-6-3",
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

function card(item, style, eager = false, highlighted = false) {
  const { title, source, topic, excerpt, url } = item;
  const label = topics.get(topic);
  return `<article class="story ${style}" data-topic="${esc(topic)}"${highlighted ? " data-highlight hidden" : ""}>
    <a href="${esc(url)}" target="_blank" rel="noopener noreferrer">
      ${style === "note" ? "" : picture(item, eager)}
      <div class="copy">
        ${label ? `<span class="tag">${esc(label)}</span>` : ""}
        <h3>${esc(title)}</h3>
        ${excerpt && ["cover", "row", "spot"].includes(style) ? `<p>${esc(excerpt)}</p>` : ""}
        <div class="meta"><span>${esc(source)}</span>${stamp(item.date)}</div>
      </div>${style === "glass" ? icon("arrow") : ""}
    </a></article>`;
}

function filters(data, selected) {
  return `<nav class="filters" aria-label="Filter stories"><a href="#our-guides">Our Guides</a>${[
    { id: "", name: "All stories", items: data.stories }, ...data.groups,
  ].map(({ id, name, items }) => `<a href="${esc(id ? "?topic=" + id : data.path)}" data-filter="${esc(id)}" ${selected === id ? 'aria-current="true"' : ""}>
    ${icon(id || "grid")}${esc(name)} <small>${items.length}</small></a>`).join("")}</nav>`;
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
  <div class="guide-grid">${featured.map(g => `
    <a class="guide" data-guide="${esc(g.topic)}" href="/${esc(g.slug)}">
      <span class="guide-art" aria-hidden="true">${icon(guideIcons[g.topic])}${g.image ?
        `<img src="${esc(g.image)}" alt="" loading="lazy" decoding="async">` : ""}</span>
      <span class="tag">${esc(g.topic)}</span>
      <h3>${esc(g.label)}</h3>
      <p>${esc(g.summary)}</p>
    </a>`).join("")}
  </div>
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

function dashboard({ groups, stories }, updated) {
  const picks = highlights(stories, 3);
  const modules = groups.map(group => ({ ...group, items: group.items.filter(i => !picks.includes(i)) }))
    .filter(group => group.items.length);
  return `<div class="dash-title"><h2>Home overview</h2>${updated}</div>
    <div class="bento">
      ${picks.map((i, n) => card(i, "glass", !n)).join("")}
      <div class="stats">${icon("pulse")}<strong>${stories.length}</strong> stories from ${new Set(stories.map(i => i.source)).size} sources</div>
      ${modules.length ? `<nav class="jump" aria-label="Jump to topic"><a href="#our-guides">Our Guides</a>${modules.map(g =>
        `<a href="#${esc(g.id)}">${icon(g.id)}${esc(g.name)}</a>`).join("")}</nav>` : ""}
    </div>
    ${ourGuides}
    ${modules.map(({ id, name, items }, n) => {
      const [spot] = highlights(items, 1);
      const rows = items.filter(i => i !== spot);
      return `<section class="module" id="${esc(id)}"><h2>${icon(id)}${esc(name)}</h2>
        <div class="pair">${card(spot, "spot")}<div>${rows.slice(0, 4).map(i => card(i, "mini")).join("")}</div></div>
        ${rows.length > 4 ? `<details><summary>Show ${rows.length - 4} more</summary>${rows.slice(4).map(i => card(i, "mini")).join("")}</details>` : ""}</section>
        ${n === 0 ? signup() : ""}`;
    }).join("")}${modules.length ? "" : signup()}`;
}

function stream(data, selected, stories) {
  const picks = !selected && stories.length > 4 ? highlights(stories, 3) : [];
  const count = stories.length - picks.length;
  const eagerRow = picks.length ? null : stories.find(item => item.image);
  // Leave the first few headlines visible before the compact guide grid.
  const latest = stories.filter(item => !picks.includes(item));
  const split = stories.indexOf(latest[Math.min(2, latest.length - 1)]) + 1;
  const rows = stories.map(i => card(i, "row", i === eagerRow, picks.includes(i)));
  const strip = picks.length ? `<section class="highlights"><h2 class="label">${icon("pulse")} Highlights</h2>
    <div class="strip">${picks.map((i, n) => card(i, "flash", !n)).join("")}</div></section>` : "";
  return `${strip}
    <div class="workspace">
      <aside><label hidden class="search">${icon("search")}<input type="search" aria-label="Search stories" placeholder="Search stories"></label>
        ${filters(data, selected)}</aside>
      <section class="results"><h2 class="label" aria-live="polite">Latest stories · ${count}</h2>
        ${rows.slice(0, split).join("")}${ourGuides}${rows.slice(split).join("")}
        <p hidden id="empty">No matches. Try another topic or search term.</p>
      </section>
    </div>${signup()}`;
}

export function renderHome(aggregate, version, filter = "", path = `/v${version}`, data = collect(aggregate)) {
  data.path = path;
  const group = version !== 2 && data.groups.find(g => g.id === filter);
  const selected = group?.id || "";
  const stories = group?.items || data.stories;
  const updated = Date.parse(aggregate.refreshedAt) ?
    `<span class="updated">Updated ${esc(formatAst(aggregate.refreshedAt, false))}</span>` : "";
  const content = !stories.length ? `<h2>Stories are updating</h2><p>Check back soon or browse our <a href="/explainers">guides</a>.</p>${ourGuides}${signup()}`
    : version === 1 ? magazine(data, selected, stories)
    : version === 2 ? dashboard(data, updated) : stream(data, selected, stories);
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
</head><body class="v${version}">
<a class="skip" href="#main">Skip to stories</a>
<header><div class="wrap mast">
<h1><a href="/">${icon("home")}HA News</a></h1>
<nav class="switch" aria-label="Layouts and sections">${[1,2,3].map(v => `<a href="/v${v}" ${version === v ? 'aria-current="page"' : ""}>V${v}</a>`).join("")}<a href="/feeds">Feeds</a></nav>
<a class="extra" href="/explainers">Guides</a><a class="extra" href="/about">About</a><a class="extra" href="/advertise">Advertise</a>
<button type="button" hidden id="theme" aria-label="Dark mode">${icon("theme")}</button>
<a class="primary" href="#subscribe">${icon("mail")} Subscribe</a>
</div></header>
<main id="main" class="wrap">${content}
${data.shelf.length ? `<details class="shelf"><summary>Release notes &amp; industry <small>${data.shelf.length}</small></summary>${data.shelf.map(i => card(i, "note")).join("")}</details>` : ""}
</main><footer class="wrap"><a href="/">hanews.org</a>${version !== 2 ? updated : ""}<a href="/explainers">Guides</a><a href="/about">About</a><a href="/advertise">Advertise</a><a href="/feeds">All feeds</a></footer>
</body></html>`;
}

const HOME_CACHE = "public, max-age=180, s-maxage=1800, stale-while-revalidate=3600";

export function home(version) {
  return async ({ env, request }) => {
    const method = request.method.toUpperCase();
    if (!["GET", "HEAD"].includes(method)) return methodNotAllowed();
    const respond = (html, populated) => finish({ method }, html, "text/html; charset=utf-8",
      populated ? HOME_CACHE : SHORT_CACHE, populated ? "kv" : "empty");
    try {
      const url = new URL(request.url);
      const aggregate = await readFeedsKv(env) || { feeds: [] };
      const data = collect(aggregate);
      const path = url.pathname === "/" ? "/" : `/v${version}`;
      const html = method === "HEAD" ? "" : renderHome(aggregate, version, url.searchParams.get("topic"), path, data);
      return respond(html, data.stories.length > 0);
    } catch {
      console.warn("Home feed unavailable");
      return respond(renderHome({ feeds: [] }, version), false);
    }
  };
}
