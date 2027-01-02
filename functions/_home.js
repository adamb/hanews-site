import { icon } from "./_icons.js";
import { footer, masthead, mastheadAssets } from "./_masthead.js";
import { isForumPost } from "./_forums.js";
import { industry, practical } from "./_editorial.js";
import { signup, signupAssets } from "./_signup.js";
import { featured, recentBriefs } from "../data/guides.mjs";
import {
  SHORT_CACHE, esc, finish, formatAst, isLowPriority, methodNotAllowed,
  filterStoryImages, forumItems, prepareFeedItems, readFeedsKv, restoreEnclosureStories, safeImageUrl, videoIndex,
} from "./_feeds.js";
import { classifyItem, TOPIC_GROUPS } from "./feed-topics.js";

const topics = new Map(TOPIC_GROUPS.map(({ id, name }) => [id, name]));
topics.set("videos", "Videos");
const monthlyRelease = /\bHome Assistant(?: Core)? 20\d{2}\.\d{1,2}(?:\.0)?(?![\d.])/i;

function storyUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch { /* Ignore malformed links. */ }
  return "";
}

// The refresh job already deduplicates and limits the page groups. Older KV
// snapshots may only have feeds. Read those directly without rebuilding /feeds.
function collect(aggregate) {
  aggregate = filterStoryImages(aggregate);
  const { videos, matches } = videoIndex(aggregate);
  aggregate = restoreEnclosureStories(aggregate, matches);
  const buckets = new Map([...topics.keys(), "shelf"].map(id => [id, []]));
  const seen = new Set();
  function add(item, topic, feed) {
    if (!item?.title || !buckets.has(topic) || isForumPost(item, feed)) return;
    const title = String(item.title).trim();
    if (topic !== "videos") {
      if (matches(item, feed)) return;
      if (monthlyRelease.test(title)) topic = "home-assistant";
      else if (industry.test(title) || /releases\.atom/.test(item.feed_url)) topic = "shelf";
    }
    const bucket = buckets.get(topic);
    if (!title) return;
    const url = storyUrl(item.url);
    if (!url || seen.has(url)) return;
    seen.add(url);
    bucket.push({
      title, url, topic, source: String(feed?.name || item.source || new URL(url).hostname),
      image: safeImageUrl(item.image), excerpt: String(item.excerpt || ""),
      date: Date.parse(item.date) || 0,
    });
  }
  if (Array.isArray(aggregate.page?.groups)) {
    for (const group of aggregate.page.groups) {
      if (!group || group.id === "community" || !Array.isArray(group.items)) continue;
      for (const item of group.items) add(item, group.id);
    }
    if (Array.isArray(aggregate.page.shelf)) {
      for (const item of aggregate.page.shelf) add(item, "shelf");
    }
  } else {
    for (const feed of aggregate.feeds || []) {
      if (!Array.isArray(feed?.items)) continue;
      const low = isLowPriority(feed) || /releases\.atom/.test(feed.feed_url);
      for (const item of prepareFeedItems({ ...feed, items: feed.items.filter(Boolean) })) {
        add(item, low ? "shelf" : item.topic || classifyItem(item, feed), feed);
      }
    }
  }
  const newest = (a, b) => b.date - a.date;
  const groups = TOPIC_GROUPS.map(group => ({
    ...group, items: buckets.get(group.id).sort(newest).slice(0, 16),
  })).filter(group => group.items.length);
  const stories = groups.flatMap(group => group.items).sort(newest);
  for (const item of videos) add(item, "videos");
  if (buckets.get("videos").length) groups.push({ id: "videos", name: "Videos", items: buckets.get("videos").sort(newest) });
  const forums = forumItems(aggregate.feeds).map(item => ({
    ...item, topic: "forums", date: Date.parse(item.date) || 0,
  }));
  return { groups, stories, shelf: buckets.get("shelf").sort(newest).slice(0, 18), forums };
}

function highlights(stories, count) {
  const latest = stories[0]?.date || 0;
  const score = item => (practical.test(item.title) ? 24 : 0)
    + (item.topic === "home-assistant" ? 12 : 0)
    + (item.image ? 48 : 0) - (latest - item.date) / 3600000;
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

function picture(item, eager) {
  if (!item.image) return "";
  return `<span class="photo" aria-hidden="true"><img src="${esc(item.image)}" alt="" loading="${eager ? "eager" : "lazy"}" ${eager ? 'fetchpriority="high" ' : ""}decoding="async" referrerpolicy="no-referrer"></span>`;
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
  return `<nav class="filters" aria-label="Filter stories"><a href="${selected ? "/" : ""}#our-guides">Our Guides</a>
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

function magazine(selected, stories) {
  const videoView = selected === "videos";
  const [lead, ...rail] = videoView ? stories.slice(0, 5) : highlights(stories, 5);
  const rest = stories.filter(item => item !== lead && !rail.includes(item));
  return `<div class="spread">${card(lead, "cover", true)}
    ${rail.length ? `<section><h2 class="rule">${videoView ? "Latest videos" : "Top stories"}</h2>${rail.map(i => card(i, "side")).join("")}</section>` : ""}</div>
    ${rest.length ? `<h2 class="rule">More in ${esc(topics.get(selected) || "smart home")}</h2>
    <div class="grid">${rest.map(i => card(i, "tile")).join("")}</div>` : ""}`;
}

function shelf(title, items) {
  return items.length ? `<details class="shelf"><summary>${esc(title)} <small>${items.length}</small></summary>${items.map(i => card(i, "note")).join("")}</details>` : "";
}

function view(data, filter) {
  const group = data.groups.find(g => g.id === filter);
  if (filter === "videos" && !group) return { selected: filter, stories: [] };
  return { selected: group?.id || "", stories: group?.items || data.stories };
}

export function renderHome(aggregate, filter = "", data = collect(aggregate)) {
  return renderPage(aggregate, data, view(data, filter));
}

function renderPage(aggregate, data, { selected, stories }) {
  const updated = Date.parse(aggregate.refreshedAt) ?
    `<span class="updated">Updated ${esc(formatAst(aggregate.refreshedAt, false))}</span>` : "";
  const message = selected === "videos" ? "No videos are available right now" : "Stories are updating";
  const content = !stories.length ? `<h2>${message}</h2><p>Check back soon or browse our <a href="/explainers">guides</a>.</p>`
    : magazine(selected, stories);
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>HA News — Smart home news and practical guides</title>
<meta name="description" content="Follow Home Assistant, Matter, home networking and DIY projects with practical guides, fixes and buying advice.">
<link rel="canonical" href="https://hanews.org/">
${mastheadAssets}
${signupAssets}
</head><body class="magazine">
<a class="skip" href="#main">Skip to stories</a>
${masthead()}
<main id="main" class="wrap">
${filters(data, selected)}
${content}
${shelf("Release notes & industry", data.shelf)}
${shelf("From the forums", data.forums)}
${signup()}
${selected ? "" : ourGuides}
</main>${footer(updated)}
</body></html>`;
}

const HOME_CACHE = "public, max-age=180, s-maxage=1800, stale-while-revalidate=3600";

export async function home({ env, request }) {
  const method = request.method.toUpperCase();
  if (!["GET", "HEAD"].includes(method)) return methodNotAllowed();
  const respond = (html, populated) => finish({ method }, html, "text/html; charset=utf-8",
    populated ? HOME_CACHE : SHORT_CACHE, populated ? "kv" : "empty");
  const filter = new URL(request.url).searchParams.get("topic");
  try {
    const aggregate = await readFeedsKv(env);
    if (!aggregate) return unavailable();
    const data = collect(aggregate);
    const page = view(data, filter);
    const html = method === "HEAD" ? "" : renderPage(aggregate, data, page);
    return respond(html, page.stories.length > 0);
  } catch {
    console.warn("Home feed unavailable");
    return unavailable();
  }

  // A failed read cannot tell us whether a requested topic is retired.
  function unavailable() {
    const empty = { feeds: [] };
    return respond(renderPage(empty, collect(empty), { selected: filter, stories: [] }), false);
  }
}
