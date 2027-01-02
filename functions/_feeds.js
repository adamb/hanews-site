// Aggregation for /feeds.
// A visitor request never fetches sources. It only reads the aggregate that
// the hourly job stored at SUBSCRIBERS key "feeds:aggregate".
// The same KV namespace holds subscribers under other keys. Do not write
// subscriber records from this file.

import { faviconLinks } from "./_favicons.js";
import { isForumPost, qualifiesForForum, showcaseCategory } from "./_forums.js";
import { excludedRadio, excludedVideo } from "./_editorial.js";
import { TOPIC_GROUPS, classifyItem } from "./feed-topics.js";

export const USER_AGENT = "HANewsBot/1.0 (+https://hanews.org/feeds)";
export const HOUR_CACHE =
  "public, max-age=3600, s-maxage=3600, stale-while-revalidate=21600";
export const SHORT_CACHE = "public, max-age=120";

const FRESH_MS = 60 * 60 * 1000;
export const FEEDS_KV_KEY = "feeds:aggregate";
const MAX_BYTES = 800000;
const PARSE_ITEMS = 12;
const KEEP_ITEMS = 8;
const KEEP_ITEMS_LOW = 4;
const AGGREGATE_MAX_BYTES = 1800000;
const SECTION_LIMIT = 10;
const AST = "America/Puerto_Rico";
const ARCTIC_ENDPOINT = "https://arctic-shift.photon-reddit.com/api/posts/search";
const ARCTIC_FIELDS = "title,created_utc,score,id,selftext,subreddit";
const ARCTIC_WINDOW_HOURS = 168;
const ARCTIC_LIMIT = 60;
const ARCTIC_RETRY_LIMIT = 25;
// Posts newer than min_score_age_hours skip the score floor. Cap how many of
// those unscored posts we keep so a busy sub does not fill the river.
const FRESH_SCORE_CAP = 4;

const HOST_LIMIT = {
  "www.reddit.com": 1,
  "reddit.com": 1,
  "forum.openwrt.org": 1,
  "community.home-assistant.io": 1,
  "arctic-shift.photon-reddit.com": 1,
  "github.com": 2,
  "www.youtube.com": 2,
  "youtube.com": 2,
};
const STALE_MS = 48 * 60 * 60 * 1000;
// Older documents can include Shorts and kitchen reviews under Videos.
export const FEEDS_HTML_KEY = "feeds:html:v6";

export function isArcticShift(feed) {
  const kind = String((feed && (feed.intake || feed.type || feed.format)) || "");
  return kind === "arctic-shift";
}

export function isLowPriority(feed) {
  if (!feed) return false;
  return feed.priority === "low" || feed.status === "deprioritize";
}

export function keepCount(feed) {
  return isLowPriority(feed) ? KEEP_ITEMS_LOW : KEEP_ITEMS;
}

export function capAggregate(aggregate, maxBytes = AGGREGATE_MAX_BYTES) {
  const feeds = (aggregate && aggregate.feeds) || [];
  const encoder = new TextEncoder();
  const bytes = value => encoder.encode(JSON.stringify(value)).length;
  let size = bytes(aggregate);
  if (size <= maxBytes) return aggregate;
  const dropOne = (lists, lowOnly) => {
    let target = null;
    for (const feed of lists) {
      if (!Array.isArray(feed?.items) || !feed.items.length) continue;
      if (lowOnly && !isLowPriority(feed)) continue;
      const oldest = feed.items[feed.items.length - 1];
      if (!target || String(oldest?.date || "") < String(target.items[target.items.length - 1]?.date || "")) {
        target = feed;
      }
    }
    if (!target) return false;
    size -= bytes(target.items.pop()) + (target.items.length ? 1 : 0);
    return true;
  };
  // Showcase items have no prepared copy. Preserve them until all other lists run out.
  const ordinary = feeds.filter(feed => !showcaseCategory(feed));
  while (size > maxBytes && dropOne(ordinary, true)) {}
  while (size > maxBytes && dropOne(ordinary, false)) {}
  // Unusually large URLs could exhaust the budget even without raw items.
  if (size > maxBytes && aggregate.page) {
    const { groups, videos, shelf } = aggregate.page;
    const lists = [...(Array.isArray(groups) ? groups : []), { items: videos }, { items: shelf }];
    while (size > maxBytes && dropOne(lists, false)) {}
  }
  while (size > maxBytes && dropOne(feeds, false)) {}
  if (size > maxBytes) throw new Error("Feed metadata exceeds aggregate size limit");
  return aggregate;
}

export function arcticSubreddit(feed) {
  if (!feed) return "";
  const direct = feed.subreddit || (feed.arctic && feed.arctic.subreddit) || "";
  if (/^[A-Za-z0-9_]{2,30}$/.test(direct)) return direct;
  try {
    const sub = new URL(feed.feed_url).searchParams.get("subreddit") || "";
    if (/^[A-Za-z0-9_]{2,30}$/.test(sub)) return sub;
  } catch (err) {
    /* no url */
  }
  return "";
}

export function activeFeeds(catalog) {
  const list = catalog && Array.isArray(catalog.feeds) ? catalog.feeds : [];
  return list.filter((feed) => {
    if (!feed || !feed.name || !feed.category) return false;
    if (feed.status === "dropped") return false;
    if (isArcticShift(feed)) return !!arcticSubreddit(feed);
    if (!feed.feed_url) return false;
    return /^https?:\/\//i.test(String(feed.feed_url));
  });
}

export function categoriesOf(catalog, feeds) {
  if (catalog && Array.isArray(catalog.categories) && catalog.categories.length) {
    return catalog.categories.slice();
  }
  const seen = [];
  for (const feed of feeds || []) {
    if (feed.category && !seen.includes(feed.category)) seen.push(feed.category);
  }
  return seen;
}

export function cacheControlFor(aggregate) {
  const feeds = (aggregate && aggregate.feeds) || [];
  const useful = feeds.some((feed) => feed.ok || (feed.items && feed.items.length));
  return useful ? HOUR_CACHE : SHORT_CACHE;
}

export function aggregateFreshForMs(feeds) {
  const blocked = (feeds || []).some(
    (feed) => feed && feed.intake === "arctic-shift" && !feed.ok && feed.error === "HTTP 429"
  );
  return blocked ? 90 * 1000 : FRESH_MS;
}

export function placeholderAggregate(catalog) {
  const now = new Date().toISOString();
  return {
    refreshedAt: null,
    stale: false,
    updating: true,
    feeds: activeFeeds(catalog).map((feed) => ({
      name: feed.name,
      site_url: feed.site_url || "",
      feed_url: feed.feed_url || "",
      category: feed.category,
      priority: feed.priority || "normal",
      status: feed.status || "",
      intake: showcaseCategory(feed) ? "discourse" : isArcticShift(feed) ? "arctic-shift" : "rss",
      subreddit: arcticSubreddit(feed),
      ok: false,
      error: "updating",
      fetchedAt: now,
      lastOkAt: null,
      retained: false,
      items: [],
    })),
  };
}

export async function readFeedsKv(env) {
  try {
    const kv = env && env.SUBSCRIBERS;
    if (!kv || typeof kv.get !== "function") return null;
    const raw = await kv.get(FEEDS_KV_KEY, "json");
    if (raw && typeof raw === "object") return raw;
    if (typeof raw === "string" && raw) return JSON.parse(raw);
    return null;
  } catch (err) {
    return null;
  }
}

export async function readFeedsHtml(env) {
  try {
    const kv = env && env.SUBSCRIBERS;
    if (!kv || typeof kv.get !== "function") return "";
    const raw = await kv.get(FEEDS_HTML_KEY);
    return typeof raw === "string" && raw.includes("<html") ? raw : "";
  } catch (err) {
    return "";
  }
}

export async function loadFeeds(env, catalog) {
  let html = await readFeedsHtml(env);
  const stored = await readFeedsKv(env);
  if (stored && Array.isArray(stored.feeds) && stored.feeds.length) {
    // An old cached page may outlive a project’s 30-day window.
    if (html && stored.feeds.some(feed => showcaseCategory(feed) && feed.items?.length &&
        storedShowcaseItems(feed).length !== feed.items.length)) html = "";
    return { aggregate: stored, html, cacheControl: cacheControlFor(stored), cache: html ? "html" : "kv" };
  }
  return {
    aggregate: placeholderAggregate(catalog),
    html: "",
    cacheControl: SHORT_CACHE,
    cache: "empty",
  };
}

export function fallbackFeedsResponse(request, catalog) {
  try {
    return finish(
      request,
      renderFeedsPage(catalog, placeholderAggregate(catalog)),
      "text/html; charset=utf-8",
      SHORT_CACHE,
      "empty"
    );
  } catch (err) {
    return new Response("Feeds are updating.", {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Feeds-Cache": "empty",
      },
    });
  }
}

export function mergeResults(previous, current) {
  const prevBy = new Map();
  for (const feed of (previous && previous.feeds) || []) {
    prevBy.set(feed.feed_url, feed);
  }
  return current.map((feed) => {
    if (feed.ok) return { ...feed, retained: false, lastOkAt: feed.fetchedAt };
    const prev = prevBy.get(feed.feed_url);
    let items = prev?.items;
    if (isForumPost(null, feed)) {
      const transient = /^(?:timeout|network error|HTTP (?:408|429|5\d\d))$/.test(feed.error);
      items = transient && feed.intake === "discourse" ? storedShowcaseItems(prev) : [];
    }
    if (items?.length && (prev.ok || prev.lastOkAt)) {
      const lastOkAt = prev.lastOkAt || prev.fetchedAt;
      const age = Date.now() - Date.parse(lastOkAt || "");
      return {
        ...feed,
        items,
        lastOkAt,
        retained: true,
        stale: Number.isFinite(age) && age > STALE_MS,
      };
    }
    return { ...feed, items: [], retained: false, lastOkAt: null };
  });
}

export async function refreshFeeds(feeds, opts = {}) {
  const concurrency = opts.concurrency || 8;
  const indexed = (feeds || []).map((feed, index) => ({ feed, index }));
  const arctic = indexed.filter((row) => isArcticShift(row.feed));
  const rest = indexed.filter((row) => !isArcticShift(row.feed));
  const arcticConcurrency = Math.min(opts.arcticConcurrency || 1, concurrency);
  const out = new Array(indexed.length);
  const [arcticRows, restRows] = await Promise.all([
    runPool(arctic, arcticConcurrency, opts),
    runPool(rest, concurrency, opts),
  ]);
  for (const row of arcticRows.concat(restRows)) out[row.index] = row.result;
  return out;
}

async function runPool(rows, concurrency, opts) {
  const gates = new Map();

  async function withHost(host, fn) {
    const limit = HOST_LIMIT[host] || concurrency;
    if (!gates.has(host)) gates.set(host, { active: 0, queue: [] });
    const gate = gates.get(host);
    if (gate.active >= limit) {
      await new Promise((resolve) => gate.queue.push(resolve));
    }
    gate.active += 1;
    try {
      const result = await fn();
      if (result && result.error === "HTTP 429" && isRedditHost(host) && opts.staggerMs !== 0) {
        await sleep(1500);
      }
      return result;
    } finally {
      if (HOST_LIMIT[host] && opts.staggerMs !== 0) {
        let pause = opts.staggerMs;
        if (pause == null) {
          if (isRedditHost(host)) pause = 1200;
          else if (host === "forum.openwrt.org" || host === "community.home-assistant.io") pause = 250;
          else if (host === "arctic-shift.photon-reddit.com") pause = 700;
          else pause = 0;
        }
        await sleep(pause);
      }
      gate.active -= 1;
      const next = gate.queue.shift();
      if (next) next();
    }
  }

  const results = await mapLimit(rows, concurrency, (row) => {
    let host = "";
    try {
      host = new URL(requestUrlFor(row.feed)).host;
    } catch (err) {
      host = "";
    }
    return withHost(host, async () => ({
      index: row.index,
      result: await fetchOne(row.feed, opts),
    }));
  });
  return results;
}

function requestUrlFor(feed) {
  if (isArcticShift(feed)) return arcticEndpoint(feed);
  return feed.feed_url || "";
}

export async function fetchOne(feed, opts = {}) {
  const fetchedAt = new Date().toISOString();
  const base = {
    name: feed.name,
    ...(feed.medium && { medium: feed.medium }),
    site_url: feed.site_url || "",
    feed_url: feed.feed_url || "",
    category: feed.category,
    priority: feed.priority || "normal",
    status: feed.status || "",
    intake: showcaseCategory(feed) ? "discourse" : isArcticShift(feed) ? "arctic-shift" : "rss",
    subreddit: arcticSubreddit(feed),
    ok: false,
    error: null,
    fetchedAt,
    lastOkAt: null,
    retained: false,
    items: [],
  };
  if (showcaseCategory(feed)) return fetchShowcase(feed, base, opts);
  if (isArcticShift(feed)) return fetchArctic(feed, base, opts);
  if (isReddit(feed.feed_url)) return { ...base, error: "reddit rss disabled" };
  return fetchRss(feed, base, opts);
}

// One listing replaces RSS and per-topic lookups. Use creation time so a
// reply on an old thread cannot make it the newest project on the shelf.
async function fetchShowcase(feed, base, opts) {
  const category = showcaseCategory(feed);
  const url = feed.feed_url.replace(/\.rss$/, "/l/top.json?period=monthly");
  try {
    const request = () => (opts.fetch || fetch)(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
      signal: AbortSignal.timeout(opts.timeoutMs || 8000),
    });
    let res = await request();
    if (res.status === 429) {
      await cancelBody(res);
      await sleep(opts.retryDelayMs ?? 600);
      res = await request();
    }
    if (!res.ok) {
      await cancelBody(res);
      return { ...base, error: "HTTP " + res.status };
    }
    const topics = JSON.parse(await readText(res, MAX_BYTES))?.topic_list?.topics;
    if (!Array.isArray(topics)) return { ...base, error: "invalid topic listing" };
    const items = [];
    for (const topic of topics) {
      // Require explicit visibility and status before storing a compact item.
      if (topic?.visible !== true || topic.archived !== false || topic.archetype !== "regular" ||
          !Number.isSafeInteger(topic.id) || topic.id <= 0 || !Number.isSafeInteger(topic.like_count) ||
          !topic.created_at || !qualifiesForForum(topic, category)) continue;
      items.push({
        title: clip(cleanText(topic.title), 240),
        url: new URL("/t/" + topic.id, url).href,
        date: new Date(topic.created_at).toISOString(),
        topic: "forums",
        category_id: category,
        like_count: topic.like_count,
        op_like_count: topic.op_like_count,
        views: topic.views,
      });
      // Keep the monthly ranking for selection, then display newest first.
      if (items.length === KEEP_ITEMS_LOW) break;
    }
    return { ...base, ok: true, lastOkAt: base.fetchedAt, items: items.sort(compareItems) };
  } catch (err) {
    return { ...base, error: err instanceof SyntaxError ? "invalid topic listing" : fetchError(err) };
  }
}

async function fetchRss(feed, base, opts) {
  const fetchImpl = opts.fetch || fetch;
  const timeoutMs = opts.timeoutMs || 8000;
  const attempts = 2;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      const res = await fetchImpl(feed.feed_url, {
        method: "GET",
        redirect: "follow",
        headers: {
          "User-Agent": USER_AGENT,
          Accept:
            "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
        },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (res.status === 429 && attempt < attempts - 1) {
        await cancelBody(res);
        const delay = opts.retryDelayMs == null ? 600 : opts.retryDelayMs;
        await sleep(delay);
        continue;
      }
      if (!res.ok) {
        await cancelBody(res);
        return { ...base, error: "HTTP " + res.status };
      }
      const xml = await readText(res, MAX_BYTES);
      const parsed = parseFeed(xml, feed.feed_url, feed);
      if (!parsed.ok) return { ...base, error: parsed.error || "not a feed" };
      return {
        ...base,
        ok: true,
        error: null,
        lastOkAt: base.fetchedAt,
        items: parsed.items,
      };
    } catch (err) {
      return { ...base, error: fetchError(err) };
    }
  }
  return { ...base, error: "HTTP 429" };
}

async function fetchArctic(feed, base, opts) {
  const fetchImpl = opts.fetch || fetch;
  const timeoutMs = opts.timeoutMs || 8000;
  const sub = arcticSubreddit(feed);
  if (!sub) return { ...base, error: "missing subreddit" };
  const nowSec = opts.nowSec || Math.floor(Date.now() / 1000);
  let limit = Number(feed.arctic && feed.arctic.limit) || ARCTIC_LIMIT;
  let narrowed = false;
  let rateRetries = 0;
  const maxRateRetries = opts.rateRetries == null ? 1 : opts.rateRetries;
  for (let attempt = 0; attempt < 5; attempt++) {
    const url = arcticSearchUrl(feed, limit, nowSec);
    if (/[?&]fields=[^&]*permalink/i.test(url) || /[?&]permalink=/i.test(url)) {
      return { ...base, error: "bad arctic query" };
    }
    try {
      const res = await fetchImpl(url, {
        method: "GET",
        redirect: "follow",
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (res.status === 422 && !narrowed) {
        await cancelBody(res);
        limit = ARCTIC_RETRY_LIMIT;
        narrowed = true;
        continue;
      }
      if (res.status === 429 && rateRetries < maxRateRetries) {
        await cancelBody(res);
        rateRetries += 1;
        const delay = opts.retryDelayMs == null ? 1500 : opts.retryDelayMs;
        await sleep(delay);
        continue;
      }
      if (!res.ok) {
        await cancelBody(res);
        return { ...base, error: "HTTP " + res.status };
      }
      const text = await readText(res, MAX_BYTES);
      const parsed = parseArctic(text, feed, nowSec);
      if (!parsed.ok) return { ...base, error: parsed.error || "not a feed" };
      return {
        ...base,
        ok: true,
        error: null,
        lastOkAt: base.fetchedAt,
        items: parsed.items.slice(0, keepCount(feed)),
      };
    } catch (err) {
      return { ...base, error: fetchError(err) };
    }
  }
  return { ...base, error: "HTTP 422" };
}

function fetchError(err) {
  const name = err && err.name ? err.name : "";
  const message = String((err && err.message) || err || "");
  if (name === "TimeoutError" || name === "AbortError" || /timeout/i.test(message)) return "timeout";
  return "network error";
}

function arcticEndpoint(feed) {
  const raw = (feed.arctic && feed.arctic.endpoint) || ARCTIC_ENDPOINT;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return ARCTIC_ENDPOINT;
    return url.origin + url.pathname;
  } catch (err) {
    return ARCTIC_ENDPOINT;
  }
}

function arcticFields(feed) {
  const raw = (feed.arctic && feed.arctic.fields) || ARCTIC_FIELDS;
  const allowed = new Set(ARCTIC_FIELDS.split(","));
  const picked = String(raw)
    .split(",")
    .map((part) => part.trim().toLowerCase())
    .filter((part) => part && part !== "permalink" && allowed.has(part));
  return picked.length ? picked.join(",") : ARCTIC_FIELDS;
}

function arcticWindowHours(feed) {
  const raw = feed.arctic && feed.arctic.after;
  if (raw == null || raw === "") return ARCTIC_WINDOW_HOURS;
  const text = String(raw).trim();
  const hours = text.match(/^(\d+)\s*h$/i);
  if (hours) return Number(hours[1]);
  const asNumber = Number(text);
  if (Number.isFinite(asNumber) && asNumber > 0 && asNumber < 24 * 60) return asNumber;
  return ARCTIC_WINDOW_HOURS;
}

export function arcticSearchUrl(feed, limit, nowSec) {
  const after = nowSec - arcticWindowHours(feed) * 3600;
  const url = new URL(arcticEndpoint(feed));
  url.searchParams.set("subreddit", arcticSubreddit(feed));
  url.searchParams.set("after", String(after));
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("fields", arcticFields(feed));
  return url.href;
}

export function parseArctic(jsonText, feed, nowSec) {
  let body;
  try {
    body = JSON.parse(String(jsonText || ""));
  } catch (err) {
    return { ok: false, error: "not a feed", items: [] };
  }
  const rows = Array.isArray(body) ? body : body && Array.isArray(body.data) ? body.data : null;
  if (!rows) return { ok: false, error: "not a feed", items: [] };
  const minScore =
    feed.arctic && feed.arctic.min_score != null && feed.arctic.min_score !== ""
      ? Number(feed.arctic.min_score)
      : 0;
  const ageHours =
    feed.arctic && feed.arctic.min_score_age_hours != null
      ? Number(feed.arctic.min_score_age_hours)
      : 36;
  const ageSec = (Number.isFinite(ageHours) ? ageHours : 36) * 3600;
  const floor = Number.isFinite(minScore) ? minScore : 0;
  const subFallback = arcticSubreddit(feed);
  const scored = [];
  const fresh = [];
  const seen = new Set();
  for (const row of rows) {
    if (!row || typeof row !== "object") continue;
    const id = String(row.id || "").trim();
    if (!/^[a-z0-9]+$/i.test(id) || seen.has(id)) continue;
    const title = cleanText(row.title || "");
    if (!title || title === "[deleted]" || title === "[removed]") continue;
    const created = Number(row.created_utc);
    const hasDate = Number.isFinite(created);
    const age = hasDate ? nowSec - created : Infinity;
    const scoreNum = Number(row.score);
    const score = Number.isFinite(scoreNum) ? scoreNum : 0;
    const young = hasDate && age < ageSec;
    const passes = score >= floor;
    if (!passes && !young) continue;
    const fromPost = String(row.subreddit || "");
    const sub = /^[A-Za-z0-9_]{2,30}$/.test(fromPost) ? fromPost : subFallback;
    if (!sub) continue;
    seen.add(id);
    const item = {
      title: title.length > 240 ? clip(title, 240) : title,
      url: "https://www.reddit.com/r/" + sub + "/comments/" + id + "/",
      date: hasDate ? new Date(created * 1000).toISOString() : null,
      excerpt: excerptFromSelftext(row.selftext),
    };
    if (passes) scored.push(item);
    else fresh.push(item);
  }
  scored.sort(compareItems);
  fresh.sort(compareItems);
  const items = scored.concat(fresh.slice(0, FRESH_SCORE_CAP)).sort(compareItems).slice(0, KEEP_ITEMS);
  return { ok: true, error: null, items };
}

function excerptFromSelftext(raw) {
  const plain = tidyExcerpt(cleanText(String(raw || "")).slice(0, 8000));
  if (plain.length < 20) return "";
  return clip(plain, 300);
}

export function parseFeed(xml, base, feed = { feed_url: base }) {
  const youtube = videoSource(feed);
  const text = String(xml || "").replace(/^\uFEFF/, "");
  if (!isFeedDocument(text)) return { ok: false, error: "not a feed", items: [] };
  const entries = extractBlocks(text, "entry");
  const blocks = entries.length ? entries : extractBlocks(text, "item");
  const items = [];
  const seen = new Set();
  for (const block of blocks) {
    const item = parseItem(block, base);
    if (!item || seen.has(item.url) || (youtube && excludedVideo(item))) continue;
    seen.add(item.url);
    items.push(item);
    // YouTube can return 15 uploads. Rank all eligible entries before storing the newest.
    if (!youtube && items.length >= PARSE_ITEMS) break;
  }
  items.sort(compareItems);
  return { ok: true, error: null, items: items.slice(0, keepCount(feed)) };
}

function parseItem(block, base) {
  const titleEl = walkElements(block, "title", 1)[0];
  const plainTitle = toPlain(titleEl ? titleEl.text : "");
  if (!plainTitle) return null;
  const url = pickLink(block, base);
  if (!url) return null;
  const item = {
    title: plainTitle.length > 240 ? clip(plainTitle, 240) : plainTitle,
    url,
    date: parseDate(block),
    excerpt: excerptFrom(block),
  };
  const image = imageFrom(block, url);
  if (image) item.image = image;
  return item;
}

function imageFrom(block, itemUrl) {
  const candidates = [];
  for (const name of ["thumbnail", "content"]) {
    for (const el of walkElements(block, name, 6)) {
      const href = attr(el.attrs, "url") || attr(el.attrs, "href");
      const type = (attr(el.attrs, "type") || attr(el.attrs, "medium") || "").toLowerCase();
      if (href && (!type || type.includes("image") || /\.(jpe?g|png|webp|gif)(\?|$)/i.test(href))) {
        candidates.push(href);
      }
    }
  }
  for (const el of walkElements(block, "enclosure", 4)) {
    const href = attr(el.attrs, "url");
    const type = (attr(el.attrs, "type") || "").toLowerCase();
    if (href && (!type || type.startsWith("image/"))) candidates.push(href);
  }
  const html = String(block || "");
  const img = html.match(/<img\b[^>]*\bsrc\s*=\s*("([^"]+)"|'([^']+)')/i);
  if (img) candidates.push(img[2] || img[3] || "");
  for (const raw of candidates) {
    const url = safeImageUrl(raw, itemUrl);
    if (url) return url;
  }
  return youtubeThumb(itemUrl);
}

function youtubeThumb(url) {
  try {
    const parsed = new URL(url);
    let id = "";
    if (parsed.hostname === "youtu.be") id = parsed.pathname.slice(1);
    else if (parsed.hostname === "youtube.com" || parsed.hostname.endsWith(".youtube.com")) {
      id = parsed.searchParams.get("v") || "";
      const embed = parsed.pathname.match(/\/(?:embed|shorts)\/([\w-]{11})/);
      if (!id && embed) id = embed[1];
    }
    if (/^[\w-]{11}$/.test(id)) return "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg";
  } catch (err) {
    return "";
  }
  return "";
}

const genericArt = /avatars\d*\.githubusercontent|opengraph\.githubassets|\/(?:user_avatar|avatars?|emojis?)\/|daily-og\./i;
// Discourse keeps the same upload hash in resized versions of these site logos.
const forumLogo = /\/(?:50e585faea85010ebb16d3d466f071ef90ec1393|c6b150b91322bbf7137c5124594bff3f5de0a3e4|2965b316403db302c535cae40139e8c49bbad6e3)[_.]/i;

const siteArt = new Set([
  "https://www.home-assistant.io/images/default-social.png",
  "https://contributors.home-assistant.io/og/blog.png",
  "https://esphome.io/images/og.webp",
]);
const proxmoxLogo = /^https:\/\/forum\.proxmox\.com\/styles\/(?:[^/?#]+\/)*proxmox-logo[.-]/i;

// Match asset names, not arbitrary substrings like YouTube's hqdefault.jpg.
const placeholder = "(?:default|fallback|placeholder)";
const media = "(?:og|opengraph|social|share|twitter|image|card|thumbnail)";
const defaultArt = new RegExp(
  `^${placeholder}(?:[.]\\w+)?$|(?:^|[-_.])(?:${placeholder}[-_.]?${media}|${media}[-_.]?${placeholder})(?:[-_.]|$)`, "i"
);
const siteShareArt = /^\/(?:(?:assets|static|public|images?|img|media)\/)*(?:(?:social|share)[-_]?(?:card|image)|og[-_]?image)\.\w+$/i;
const brandArt = /(?:^|[-_.])(?:logos?|wordmark|favicon)(?:[-_.](?:white|black|light|dark|stacked|horizontal|vertical|banner|full|color|transparent|\d+(?:x\d+)?))*\.\w+$/i;

export function safeImageUrl(value, base) {
  const url = safeUrl(decodeXml(String(value || "")), base);
  if (!url || !/^https:\/\//i.test(url)) return "";
  if (/\.(svg|mp4|webm|m3u8)(\?|$)/i.test(url)) return "";
  if (genericArt.test(url) || forumLogo.test(url) || proxmoxLogo.test(url)) return "";
  if (siteArt.has(url.split(/[?#]/, 1)[0])) return "";
  const path = new URL(url).pathname;
  const file = path.split("/").pop();
  if (defaultArt.test(file) || siteShareArt.test(path) || brandArt.test(file) || /\/(?:logos?|wordmarks?)\//i.test(path)) return "";
  return url;
}

// Preserve content IDs (including query-based image endpoints), ignoring only
// presentation parameters. Never use the comparison key as an image source.
function imageKey(image) {
  const url = new URL(image);
  url.hash = "";
  for (const key of [...url.searchParams.keys()]) {
    if (/^(?:w|h|width|height|size|resize|fit|crop|dpr|quality|q|format|fm)$/i.test(key)) url.searchParams.delete(key);
  }
  url.searchParams.sort();
  return url.href;
}

function storyKey(value) {
  const href = safeUrl(value);
  if (!href) return "";
  const url = new URL(href);
  for (const key of [...url.searchParams.keys()]) {
    if (/^(?:utm_.*|fbclid|gclid|msclkid|mc_cid|mc_eid|ref_src)$/i.test(key)) url.searchParams.delete(key);
  }
  url.searchParams.sort();
  return url.host.replace(/^www\./, "") + url.pathname.replace(/\/+$/, "") + url.search;
}

// A syndicated headline can connect several URLs, each of which may also
// appear with a slightly different headline in another feed.
function sharedByStories(copies) {
  const aliases = new Map();
  function connect(a, b) {
    if (!aliases.has(a)) aliases.set(a, new Set());
    aliases.get(a).add(b);
  }
  for (const item of copies) {
    const key = storyKey(item.url);
    if (!key) continue;
    const url = "url:" + key;
    const title = normTitle(item.title);
    const headline = title ? "title:" + title : url;
    connect(url, headline);
    connect(headline, url);
  }
  if (!aliases.size) return false;
  // Set iteration visits newly added aliases, including indirect matches.
  const seen = new Set([aliases.keys().next().value]);
  for (const alias of seen) {
    for (const match of aliases.get(alias)) seen.add(match);
  }
  return seen.size !== aliases.size;
}

// Run before selecting stories so even artwork shared across topics is caught.
// Older KV snapshots can contain both raw and prepared copies of the same URL.
export function filterStoryImages(aggregate) {
  const feeds = Array.isArray(aggregate?.feeds) ? aggregate.feeds : [];
  if (aggregate?.imagesFiltered && Array.isArray(aggregate.feeds)) return aggregate;
  const byImage = new Map();
  const lowSources = new Set(feeds.filter(isLowPriority).map(feed => feed.name).filter(Boolean));
  function clean(item, feed, topicId) {
    if (!item?.image) return item;
    const image = safeImageUrl(item.image);
    const copy = { ...item, image };
    if (!image || isLowPriority(feed) || isLowPriority(item) || lowSources.has(item.source) ||
        isForumPost(item, feed) || isReleaseFeed(item) || /releases\.atom/.test(feed?.feed_url) ||
        /\brelease notes\b/i.test(item.title)) return copy;
    const topic = item.topic || topicId || classifyItem(item, feed);
    if (["community", "forums", "shelf"].includes(topic)) return copy;
    const key = imageKey(image);
    if (!byImage.has(key)) byImage.set(key, []);
    byImage.get(key).push(copy);
    return copy;
  }
  const cleanGroup = (group, cleanItem) => Array.isArray(group?.items)
    ? { ...group, items: group.items.map(cleanItem) } : group;
  const result = {
    ...aggregate, imagesFiltered: true,
    feeds: feeds.map(feed => cleanGroup(feed, item => clean(item, feed))),
  };
  const page = aggregate?.page;
  if (Array.isArray(page?.groups)) {
    result.page = {
      ...page, groups: page.groups.map(group => cleanGroup(group, item => clean(item, null, group.id))),
    };
  }
  if (Array.isArray(page?.videos)) {
    result.page = { ...result.page, videos: page.videos.map(item => clean(item, null, "videos")) };
  }
  for (const copies of byImage.values()) {
    if (copies.length > 1 && sharedByStories(copies)) {
      for (const item of copies) item.image = "";
    }
  }
  return result;
}

function pickLink(block, base) {
  const links = walkElements(block, "link", 12);
  let best = "";
  let bestScore = -1;
  for (const link of links) {
    const href = attr(link.attrs, "href") || toPlain(link.text);
    const url = safeUrl(href, base);
    if (!url) continue;
    const rel = attr(link.attrs, "rel").toLowerCase();
    let score = 1;
    if (!rel || rel === "alternate") score += 5;
    if (rel.includes("self") || rel.includes("replies") || rel.includes("enclosure")) score -= 4;
    if (score > bestScore) {
      bestScore = score;
      best = url;
    }
  }
  if (best) return best;
  const guid = walkElements(block, "guid", 1)[0];
  if (!guid) return "";
  if (attr(guid.attrs, "ispermalink").toLowerCase() === "false") return "";
  return safeUrl(toPlain(guid.text), base);
}

function parseDate(block) {
  for (const name of ["published", "pubdate", "date", "updated", "modified"]) {
    const el = walkElements(block, name, 1)[0];
    if (!el) continue;
    const raw = toPlain(el.text);
    if (!raw) continue;
    const ms = Date.parse(raw);
    if (!Number.isNaN(ms)) return new Date(ms).toISOString();
  }
  return null;
}

function excerptFrom(block) {
  for (const name of ["summary", "description", "encoded", "content"]) {
    const el = walkElements(block, name, 1)[0];
    if (!el) continue;
    const plain = tidyExcerpt(toPlain(el.text.slice(0, 8000)));
    if (plain.length >= 20) return clip(plain, 300);
  }
  return "";
}

export function sectionItems(feeds, category, opts = {}) {
  const low = !!opts.low;
  function gather(perSource) {
    const pool = [];
    for (const feed of feeds || []) {
      if (feed.category !== category) continue;
      if (isLowPriority(feed) !== low) continue;
      const items = prepareFeedItems(feed).filter(item => !isVideo(item, feed)).slice(0, perSource);
      for (const item of items) {
        pool.push({
          ...item,
          source: feed.name,
          feed_url: feed.feed_url,
        });
      }
    }
    pool.sort(compareItems);
    return dedupeItems(pool);
  }
  let picked = gather(3);
  if (picked.length < 8) picked = gather(6);
  if (picked.length < 8) picked = gather(KEEP_ITEMS);
  return picked.slice(0, SECTION_LIMIT);
}

export function prepareFeedItems(feed) {
  const items = (feed && feed.items) || [];
  const kept = [];
  const held = [];
  for (const item of items) {
    if (isForumPost(item, feed)) continue;
    if (noisyTitle(feed.feed_url || "", item.title || "")) held.push(item);
    else kept.push(item);
  }
  const usable = kept.length
    ? kept
    : held.filter((item) => !/\brevoked\b/i.test(item.title || ""));
  if (!(feed.feed_url || "").includes("releases.atom")) return usable;
  return usable.map((item) => ({ ...item, excerpt: "" }));
}

export function noisyTitle(feedUrl, title) {
  if (/\(revoked\)|\brevoked\b/i.test(title)) return true;
  if (String(feedUrl).includes("meshtastic/firmware") && /\balpha\b/i.test(title)) return true;
  if (String(feedUrl).includes("chirpstack/chirpstack") && /-test\./i.test(title)) return true;
  if (String(feedUrl).includes("connectedhomeip") && /-te\d/i.test(title)) return true;
  return false;
}

export function dedupeItems(items) {
  const kept = [];
  for (const item of items) {
    const idx = kept.findIndex(
      (current) => current.url === item.url || nearDuplicate(current, item)
    );
    if (idx === -1) {
      kept.push(item);
      continue;
    }
    if (isReleaseFeed(kept[idx]) && !isReleaseFeed(item)) kept[idx] = item;
  }
  return kept;
}

function isReleaseFeed(item) {
  const url = item.url || "";
  const feedUrl = item.feed_url || "";
  return /github\.com\/[^/]+\/[^/]+\/releases/i.test(url) || feedUrl.includes("releases.atom");
}

export function nearDuplicate(a, b) {
  const na = normTitle(a.title);
  const nb = normTitle(b.title);
  if (!na || !nb) return false;
  if (na === nb) return true;
  const shorter = na.length <= nb.length ? na : nb;
  const longer = na.length <= nb.length ? nb : na;
  const shortKey = shorter.replace(/^v(?=\d)/, "");
  const contained = longer.includes(shorter) || (shortKey !== shorter && longer.includes(shortKey));
  if (!contained) return false;
  if (isVersionTitle(shorter) && shortKey.length >= 5) return true;
  if (shorter.length < 8) return false;
  return shorter.length / longer.length >= 0.72;
}

export function normTitle(title) {
  return String(title || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function isVersionTitle(norm) {
  const raw = norm.replace(/^v(?=\d)/, "").trim();
  if (!/^\d/.test(raw)) return false;
  const parts = raw.split(" ").filter(Boolean);
  if (parts.some((part) => !/^\d+$/.test(part) && !/^b\d+$/.test(part) && !/^rc\d+$/.test(part))) {
    return false;
  }
  if (parts[0].length >= 4) return true;
  return parts.length >= 3;
}

function videoSource(feed) {
  return feed?.medium === "youtube" ||
    /^https?:\/\/(?:[\w-]+\.)*youtube\.com\/feeds\/videos\.xml(?:[?#]|$)/i.test(feed?.feed_url);
}

export function isVideo(item, feed) {
  // WordPress also publishes embedded demos and animated GIFs as video
  // enclosures. Older snapshots flagged those articles, so recheck the link.
  if (videoSource(feed) || videoSource(item)) return true;
  try {
    return /(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com|vimeo\.com)\.?$/i.test(new URL(item.url).hostname);
  } catch {
    return false;
  }
}

// Older prepared cards may only have a source name. Recover videos from
// both the raw feeds and the cards until the hourly snapshot is replaced.
export function videoIndex(aggregate, { forDraft = false } = {}) {
  const valid = value => value && typeof value === "object" && !Array.isArray(value);
  const feeds = Array.isArray(aggregate?.feeds) ? aggregate.feeds.filter(valid) : [];
  const sources = new Set(feeds.filter(videoSource).map(feed => feed.name).filter(Boolean));
  const low = new Set(feeds.filter(isLowPriority).map(feed => feed.name).filter(Boolean));
  const trimmed = value => typeof value === "string" ? value.trim() : "";
  const matches = (item, feed) => sources.has(item?.source) || isVideo(item, feed);
  const pool = [];
  let backfill = false;
  function add(item, feed) {
    if (!valid(item) || !trimmed(item.url) || !trimmed(item.title) || !matches(item, feed) ||
        !safeUrl(item.url) || isForumPost(item) || isForumPost(item, feed) ||
        isLowPriority(feed) || isLowPriority(item) || low.has(item.source) || excludedRadio.test(item.title)) return;
    if (excludedVideo(item)) {
      backfill = true;
      return;
    }
    const card = { ...item, url: item.url.trim(), title: item.title.trim() };
    if (feed) {
      card.source = feed.name;
      card.feed_url = feed.feed_url;
    }
    pool.push(card);
  }

  const stored = aggregate?.page?.videos;
  if (Array.isArray(stored)) {
    for (const item of stored) add(item);
  }
  // Refill gaps in older video lists from the same snapshot before applying caps.
  // Drafts rank the full candidate pool after history and editorial exclusions.
  if (forDraft || backfill || !Array.isArray(stored)) {
    for (const feed of feeds) {
      if (!Array.isArray(feed.items)) continue;
      for (const item of prepareFeedItems({ ...feed, items: feed.items.filter(valid) })) {
        add(item, feed);
      }
    }
    const groups = Array.isArray(aggregate?.page?.groups) ? aggregate.page.groups : [];
    for (const group of [...groups, { items: aggregate?.page?.shelf }]) {
      if (!Array.isArray(group?.items)) continue;
      for (const item of group.items) {
        add(item);
      }
    }
  }
  if (forDraft) return { matches, videos: pool };

  const videos = [];
  const counts = new Map();
  for (const item of pool.sort(compareItems)) {
    const channel = trimmed(item.source);
    const count = counts.get(channel) || 0;
    if (count >= 3 || videos.some(other => other.url === item.url || nearDuplicate(other, item))) continue;
    if (channel) counts.set(channel, count + 1);
    videos.push(item);
    if (videos.length === 60) break;
  }
  return { matches, videos };
}

// Before the next refresh, an enclosure article may be absent from every
// prepared news group. Restore just the omitted cards, including ones beyond
// the stored video limit, without changing KV or fetching the source.
export function restoreEnclosureStories(aggregate, matches) {
  const page = aggregate.page;
  if (!Array.isArray(page?.groups)) return aggregate;
  const feeds = (aggregate.feeds || []).filter(Boolean);
  const byName = new Map(feeds.filter(feed => feed.name).map(feed => [feed.name, feed]));
  const recovered = new Map();
  function recover(item, feed) {
    if (typeof item?.title !== "string" || !item.title.trim() || typeof item.url !== "string" ||
        matches(item, feed) || !safeUrl(item.url) || isForumPost(item, feed) || isForumPost(item)) return;
    const original = item.topic && item.topic !== "videos" ? item.topic : classifyItem(item, feed);
    const topic = isLowPriority(feed) || isLowPriority(item) ? "shelf" : original;
    recovered.set(item.url, { ...item, topic, video: false, source: feed?.name || item.source,
      feed_url: feed?.feed_url || item.feed_url });
  }
  for (const feed of feeds) {
    if (!Array.isArray(feed.items) || videoSource(feed)) continue;
    for (const item of feed.items) {
      if (item?.video === true) recover(item, feed);
    }
  }
  if (Array.isArray(page.videos)) {
    for (const item of page.videos) recover(item, byName.get(item?.source));
  }
  if (!recovered.size) return aggregate;
  const shelf = Array.isArray(page.shelf) ? page.shelf : [];
  for (const group of [...page.groups, { items: shelf }]) {
    if (!Array.isArray(group?.items)) continue;
    for (const item of group.items) recovered.delete(item?.url);
  }
  if (!recovered.size) return aggregate;
  const cards = [...recovered.values()];
  const groups = TOPIC_GROUPS.map(topic => {
    const group = page.groups.find(group => group?.id === topic.id);
    const extra = cards.filter(item => item.topic === topic.id);
    if (!extra.length) return group;
    const existing = Array.isArray(group?.items) ? group.items.filter(Boolean) : [];
    return { ...topic, items: selectTopicItems([...existing, ...extra]) };
  }).filter(Boolean);
  const notes = cards.filter(item => item.topic === "shelf");
  return { ...aggregate, page: { ...page, groups,
    shelf: notes.length ? dedupeItems([...shelf, ...notes].sort(compareItems)).slice(0, 18) : shelf } };
}

export function topicItems(feeds, topicId) {
  const pool = [];
  for (const feed of feeds || []) {
    if (isLowPriority(feed)) continue;
    const items = prepareFeedItems(feed);
    for (const item of items) {
      const topic = item.topic || classifyItem(item, feed);
      if (topic === "shelf" || topic !== topicId || isVideo(item, feed)) continue;
      pool.push({
        ...item,
        topic,
        source: feed.name,
        feed_url: feed.feed_url,
        category: feed.category,
        intake: feed.intake || "",
      });
    }
  }
  return selectTopicItems(pool);
}

function selectTopicItems(pool) {
  pool.sort(compareItems);
  const unique = dedupeItems(pool);
  const picked = [];
  const used = new Map();
  for (const item of unique) {
    const n = used.get(item.source) || 0;
    if (n >= 3) continue;
    used.set(item.source, n + 1);
    picked.push(item);
    if (picked.length >= 16) return picked;
  }
  for (const item of unique) {
    if (picked.includes(item)) continue;
    picked.push(item);
    if (picked.length >= 16) break;
  }
  return picked;
}

export function shelfItems(feeds) {
  const pool = [];
  for (const feed of feeds || []) {
    const low = isLowPriority(feed);
    for (const item of prepareFeedItems(feed).filter(item => !isVideo(item, feed)).slice(0, 4)) {
      const topic = item.topic || classifyItem(item, feed);
      if (!low && topic !== "shelf") continue;
      pool.push({
        ...item,
        topic: "shelf",
        source: feed.name,
        feed_url: feed.feed_url,
        category: feed.category,
      });
    }
  }
  pool.sort(compareItems);
  return dedupeItems(pool).slice(0, 18);
}

// Recheck both retained and successful snapshots. Legacy RSS has no verified
// category or engagement, even when it used the same feed URL.
function storedShowcaseItems(feed) {
  const category = showcaseCategory(feed);
  if (!category || feed.intake !== "discourse" || !Array.isArray(feed.items) ||
      !(feed.ok || (feed.retained && feed.lastOkAt))) return [];
  const prefix = new URL(feed.feed_url).origin + "/t/";
  return feed.items.filter(item => Number.isSafeInteger(item?.like_count) &&
    typeof item.url === "string" && item.url.startsWith(prefix) && qualifiesForForum(item, category));
}

export function forumItems(feeds) {
  const items = [];
  if (!Array.isArray(feeds)) return items;
  for (const feed of feeds) {
    for (const item of storedShowcaseItems(feed)) {
      if (!isVideo(item, feed)) items.push({ ...item, source: feed.name });
    }
  }
  return dedupeItems(items.sort(compareItems));
}

export function prepareAggregate(aggregate) {
  aggregate = filterStoryImages(aggregate);
  const feeds = aggregate.feeds.map(feed => ({
    ...feed, items: (feed.items || []).map(item => ({ ...item, video: isVideo(item, feed) })),
  }));
  const groups = TOPIC_GROUPS.map((group) => ({
    id: group.id,
    name: group.name,
    items: topicItems(feeds, group.id),
  }));
  return {
    ...aggregate, feeds,
    page: {
      groups,
      videos: videoIndex({ feeds }).videos,
      shelf: shelfItems(feeds),
    },
  };
}

function legacyItems(feeds) {
  const pool = [];
  for (const feed of feeds || []) {
    if (isLowPriority(feed)) continue;
    for (const item of (feed.items || []).filter(item => !isVideo(item, feed)).slice(0, 2)) {
      if (isForumPost(item, feed)) continue;
      if (/\b(zigbee|z-wave|zwave)\b/i.test(item.title || "")) continue;
      pool.push({
        title: item.title,
        url: item.url,
        date: item.date,
        excerpt: item.excerpt || "",
        image: item.image || "",
        source: feed.name,
      });
    }
  }
  pool.sort(compareItems);
  return pool.slice(0, 40);
}

function legacyShelf(feeds) {
  const pool = [];
  for (const feed of feeds || []) {
    if (!isLowPriority(feed)) continue;
    for (const item of (feed.items || []).filter(item => !isVideo(item, feed)).slice(0, 2)) {
      if (isForumPost(item, feed)) continue;
      pool.push({
        title: item.title,
        url: item.url,
        date: item.date,
        excerpt: "",
        source: feed.name,
      });
    }
  }
  pool.sort(compareItems);
  return pool.slice(0, 18);
}

// A snapshot from before the catalog change can still list dropped sources.
function visibleSource(feed) {
  return feed && typeof feed === "object" && (!isForumPost(null, feed) || !!showcaseCategory(feed));
}

export function renderFeedsPage(catalog, aggregate) {
  aggregate = filterStoryImages(aggregate);
  const feeds = (aggregate.feeds || []).filter(visibleSource);
  const categories = categoriesOf(catalog, feeds);
  const refreshed = formatAst(aggregate.refreshedAt, true);
  const staleNote = aggregate.stale
    ? " A newer check failed, so this is the last good copy."
    : "";
  const refreshLine = aggregate.updating
    ? "Updating. Headlines are stored hourly and this page does not fetch sources when you open it."
    : "Updated hourly. Last refresh: " + refreshed + "." + staleNote;
  const { matches, videos } = videoIndex(aggregate);
  aggregate = restoreEnclosureStories(aggregate, matches);
  const prepared = aggregate.page && Array.isArray(aggregate.page.groups);
  const grouped = prepared
    ? aggregate.page.groups
        .filter(group => group && group.id !== "community")
        .map(group => ({ group, items: (group.items || []).filter(item => !isForumPost(item) && !matches(item)) }))
    : [];
  const videoGroup = { id: "videos", name: "Videos" };
  const tabs = (prepared && !aggregate.updating ? [...grouped, { group: videoGroup, items: videos }] : [])
    .filter((entry) => entry.items.length)
    .map(
      (entry) =>
        "<a href=\"#" +
        esc(entry.group.id) +
        "\">" +
        esc(entry.group.name) +
        "</a>"
    )
    .join("");
  let sections;
  let shelf;
  if (aggregate.updating) {
    sections = "<p class=\"feed-empty\">Updating.</p>";
    shelf = [];
  } else if (prepared) {
    sections = grouped.map((entry) => renderTopicSection(entry.group, entry.items, false)).join("");
    shelf = (aggregate.page.shelf || []).filter(item => !isForumPost(item) && !matches(item));
  } else {
    const items = legacyItems(feeds);
    sections = items.length
      ? "<section class=\"topic-sec\"><div class=\"topic-head\"><h2>Latest</h2></div><div class=\"topic-grid legacy\">" +
        items.map((item, index) => renderCard(item, index === 0 ? "lead" : "tile")).join("") +
        "</div></section>"
      : "<p class=\"feed-empty\">No items from these sources on the last check.</p>";
    shelf = legacyShelf(feeds);
  }
  const renderShelf = (title, items) => items.length
    ? '<details class="feed-shelf"><summary>' + title + '</summary><div class="feed-shelf-list">' +
      items.map((item) => renderCard(item, "brief")).join("") +
      "</div></details>"
    : "";
  const sources = categories
    .map((category) => {
      const rows = feeds.filter((feed) => feed.category === category);
      if (!rows.length) return "";
      return (
        "<h3 class=\"source-cat\">" +
        esc(category) +
        "</h3><ul class=\"sources\">" +
        rows.map(renderSource).join("") +
        "</ul>"
      );
    })
    .join("");

  return (
    "<!DOCTYPE html>\n" +
    "<html lang=\"en\">\n" +
    "<head>\n" +
    "  <meta charset=\"utf-8\">\n" +
    faviconLinks + "\n" +
    "  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n" +
    "  <title>Feeds — HA News</title>\n" +
    "  <meta name=\"description\" content=\"Headlines from the Home Assistant, Matter, OpenWrt, ESPHome, LoRaWAN, and smart-home sources HA News follows. Links go to the original. Excerpts are at most 300 characters.\">\n" +
    "  <link rel=\"canonical\" href=\"https://hanews.org/feeds\">\n" +
    "  <link rel=\"alternate\" type=\"text/x-opml\" title=\"HA News feeds\" href=\"https://hanews.org/feeds.opml\">\n" +
    "  <meta name=\"robots\" content=\"index, follow\">\n" +
    "  <link rel=\"stylesheet\" href=\"/styles.css\">\n" +
    "  <script src=\"/ga.js\" defer></script>\n" +
    "  <script src=\"https://challenges.cloudflare.com/turnstile/v0/api.js\" async defer></script>\n" +
    "</head>\n" +
    "<body>\n" +
    "  <a class=\"skip\" href=\"#main\">Skip to content</a>\n" +
    "  <div class=\"topbar\" aria-hidden=\"true\"></div>\n" +
    "  <header class=\"masthead\">\n" +
    "    <div class=\"masthead__meta\">\n" +
    "      <span class=\"dateline\">" +
    esc(formatDateline(new Date())) +
    "</span>\n" +
    "      <div class=\"masthead__aside\">\n" +
    "        <span class=\"masthead__edition\">Home automation edition</span>\n" +
    "        <button type=\"button\" class=\"signup-trigger\">Get the briefing</button>\n" +
    "      </div>\n" +
    "    </div>\n" +
    "    <a class=\"masthead__brand\" href=\"/\" aria-label=\"Home Assistant News home\">Home Assistant News</a>\n" +
    "    <p class=\"masthead__tagline\">Reporting the local stack, from radio to automations.</p>\n" +
    "  </header>\n" +
    "  <nav class=\"sectionnav\" aria-label=\"Sections\">\n" +
    "    <div class=\"sectionnav__inner\">\n" +
    "      <a href=\"/\" class=\"sectionnav__home\">HOME</a>\n" +
    "      <a href=\"/ha\">HOME ASSISTANT</a>\n" +
    "      <a href=\"/matter\">MATTER &amp; THREAD</a>\n" +
    "      <a href=\"/esphome\">ESPHOME</a>\n" +
    "      <a href=\"/devices\">DEVICES</a>\n" +
    "      <a href=\"/energy\">ENERGY</a>\n" +
    "      <a href=\"/explainers\">EXPLAINERS</a>\n" +
    "      <a href=\"/feeds\" aria-current=\"page\">FEEDS</a>\n" +
    "      <a href=\"/about\">ABOUT</a>\n" +
    "    </div>\n" +
    "  </nav>\n" +
    "  <main id=\"main\" class=\"page feeds-page\">\n" +
    "    <div class=\"sheet\">\n" +
    "      <div class=\"page-inner wide\">\n" +
    "        <p class=\"kicker\">Outside sources</p>\n" +
    "        <h1>Feeds</h1>\n" +
    "        <p class=\"lede\">Headlines from the local-stack sources we follow, grouped by topic. Every link goes to the original. Excerpts are at most 300 characters.</p>\n" +
    "        <p class=\"feed-refresh\">" +
    esc(refreshLine) +
    " <a href=\"/feeds.opml\">OPML</a></p>\n" +
    (tabs ? "<nav class=\"topic-tabs\" aria-label=\"Topics\">" + tabs + "</nav>\n" : "") +
    sections +
    (aggregate.updating ? "" : renderTopicSection(videoGroup, videos, false)) +
    renderShelf("Release notes &amp; industry", shelf) +
    renderShelf("From the forums", forumItems(feeds)) +
    "        <section class=\"sources-block\" aria-labelledby=\"sources-h\">\n" +
    "          <h2 class=\"kicker\" id=\"sources-h\">Sources</h2>\n" +
    "          <p class=\"feed-note\">The same list a feed reader can import. Each line is the site, the feed, and the last successful check or the error.</p>\n" +
    sources +
    "        </section>\n" +
    "      </div>\n" +
    "    </div>\n" +
    "  </main>\n" +
    "  <footer class=\"foot\">\n" +
    "    <div class=\"sheet foot-inner\">\n" +
    "      <span>HA News</span>\n" +
    "      <span class=\"sep\" aria-hidden=\"true\">·</span>\n" +
    "      <a href=\"https://github.com/adamb/hanews\">Pipeline on GitHub</a>\n" +
    "      <span class=\"sep\" aria-hidden=\"true\">·</span>\n" +
    "      <span>Published weekdays · Review welcome</span>\n" +
    "      <span class=\"sep\" aria-hidden=\"true\">·</span>\n" +
    "      <span>© 2026</span>\n" +
    "      <span class=\"sep\" aria-hidden=\"true\">·</span>\n" +
    "      <a href=\"/advertise\">Advertise</a>\n" +
    "      <p class=\"host\">Hosted target: Cloudflare Pages.</p>\n" +
    "    </div>\n" +
    "  </footer>\n" +
    signupDialog() +
    "  <script src=\"/subscribe.js\"></script>\n" +
    "  <script>(function(){var now=Date.now();document.querySelectorAll(\"time[datetime]\").forEach(function(el){var t=Date.parse(el.getAttribute(\"datetime\"));if(!t)return;var d=now-t;if(d<0||d>=864e5)return;if(d<36e5){el.textContent=Math.max(1,Math.round(d/6e4))+\" min ago\";return;}var h=Math.max(1,Math.round(d/36e5));el.textContent=h+(h===1?\" hour ago\":\" hours ago\");});})();</script>\n" +
    "</body>\n" +
    "</html>\n"
  );
}

function renderTopicSection(group, items, updating) {
  if (!items.length && !updating) return "";
  const unit = group.id === "videos" ? (items.length === 1 ? " video" : " videos")
    : (items.length === 1 ? " story" : " stories");
  let body;
  if (!items.length) {
    body = "<p class=\"feed-empty\">Updating.</p>";
  } else {
    const lead = renderCard(items[0], "lead");
    const rest = items.slice(1).map((item) => renderCard(item, "tile")).join("");
    body = "<div class=\"topic-grid\">" + lead + rest + "</div>";
  }
  return (
    "<section class=\"topic-sec\" id=\"" +
    esc(group.id) +
    "\" aria-labelledby=\"" +
    esc(group.id) +
    "-h\">" +
    "<div class=\"topic-head\"><h2 id=\"" +
    esc(group.id) +
    "-h\">" +
    esc(group.name) +
    "</h2><span class=\"topic-count\">" +
    (items.length ? items.length + unit : "") +
    "</span></div>" +
    body +
    "</section>"
  );
}

function renderCard(item, variant) {
  const image = safeImageUrl(item.image || "");
  const when = item.date ? formatAst(item.date, false) : "Seen";
  const stamp = item.date && !Number.isNaN(Date.parse(item.date)) ? item.date : "";
  const excerpt = item.excerpt && variant !== "brief"
    ? "<p class=\"card-excerpt\">" + esc(item.excerpt) + "</p>"
    : "";
  const picture = variant === "brief" || !image ? "" :
    `<a class="picture" href="${esc(item.url)}" rel="noopener noreferrer" tabindex="-1" aria-hidden="true"><img src="${esc(image)}" alt="" width="640" height="427" loading="lazy" decoding="async" referrerpolicy="no-referrer"></a>`;
  return (
    "<article class=\"story-card " +
    variant +
    "\">" +
    picture +
    "<div class=\"card-body\"><p class=\"card-meta\"><span class=\"card-src\">" +
    esc(item.source || "") +
    "</span><time class=\"card-when\"" +
    (stamp ? " datetime=\"" + esc(stamp) + "\"" : "") +
    ">" +
    esc(when) +
    "</time></p><h3><a href=\"" +
    esc(item.url) +
    "\" rel=\"noopener noreferrer\">" +
    esc(item.title) +
    "</a></h3>" +
    excerpt +
    "</div></article>"
  );
}

function renderSource(feed) {
  const site = safeUrl(feed.site_url);
  const feedUrl = safeUrl(readerFeedUrl(feed));
  const name = site
    ? "<a href=\"" + esc(site) + "\" rel=\"noopener noreferrer\">" + esc(feed.name) + "</a>"
    : esc(feed.name);
  const feedLink = feedUrl
    ? "<a href=\"" + esc(feedUrl) + "\" rel=\"noopener noreferrer\">feed</a>"
    : "feed";
  const via =
    feed.intake === "arctic-shift"
      ? " <span class=\"sep\" aria-hidden=\"true\">·</span> Arctic Shift"
      : "";
  return (
    "<li>" +
    name +
    " <span class=\"sep\" aria-hidden=\"true\">·</span> " +
    feedLink +
    via +
    " <span class=\"sep\" aria-hidden=\"true\">·</span> " +
    esc(sourceStatus(feed)) +
    "</li>"
  );
}

function readerFeedUrl(feed) {
  if (feed && feed.intake === "arctic-shift" && feed.subreddit) {
    return "https://www.reddit.com/r/" + feed.subreddit + "/.rss";
  }
  return (feed && feed.feed_url) || "";
}

function sourceStatus(feed) {
  if (feed.error === "updating") return "Updating";
  if (feed.ok && feed.items && feed.items.length) {
    return "Last ok " + formatAst(feed.lastOkAt || feed.fetchedAt, true);
  }
  if (feed.ok) return "Last ok " + formatAst(feed.fetchedAt, true) + " · no items";
  const err = feed.error || "error";
  if (feed.retained && feed.lastOkAt) {
    const kept = "showing items from " + formatAst(feed.lastOkAt, true);
    return feed.stale ? err + " · stale · " + kept : err + " · " + kept;
  }
  return err;
}

export function renderFeedsJson(catalog, aggregate) {
  const feeds = (aggregate.feeds || []).filter(visibleSource);
  return {
    refreshedAt: aggregate.refreshedAt,
    stale: !!aggregate.stale,
    timezone: AST,
    videos: videoIndex(aggregate).videos.map(publicItem),
    categories: categoriesOf(catalog, feeds).map((name) => ({
      name,
      items: sectionItems(feeds, name).map(publicItem),
      release_notes: sectionItems(feeds, name, { low: true }).map(publicItem),
    })),
    sources: feeds.map((feed) => ({
      name: feed.name,
      category: feed.category,
      site_url: feed.site_url,
      feed_url: feed.feed_url,
      ok: !!feed.ok,
      error: feed.ok ? null : feed.error || "error",
      lastOkAt: feed.lastOkAt,
      retained: !!feed.retained,
      items: (feed.items || []).length,
    })),
  };
}

function publicItem(item) {
  return {
    title: item.title,
    url: item.url,
    source: item.source,
    date: item.date,
    excerpt: item.excerpt || "",
  };
}

export function opmlTarget(feed) {
  if (isArcticShift(feed)) {
    const sub = arcticSubreddit(feed);
    return {
      xmlUrl: "https://www.reddit.com/r/" + sub + "/.rss",
      htmlUrl: feed.site_url || "https://www.reddit.com/r/" + sub + "/",
      description:
        "HA News reads this subreddit through Arctic Shift, not Reddit RSS. This link is the public Reddit feed for readers.",
    };
  }
  return {
    xmlUrl: feed.feed_url,
    htmlUrl: feed.site_url || "",
    description: "",
  };
}

export function renderOpml(catalog) {
  const feeds = activeFeeds(catalog);
  const groups = categoriesOf(catalog, feeds)
    .map((category) => {
      const outlines = feeds
        .filter((feed) => feed.category === category)
        .map((feed) => {
          const target = opmlTarget(feed);
          const description = target.description
            ? " description=\"" + esc(target.description) + "\""
            : "";
          return (
            "      <outline type=\"rss\" text=\"" +
            esc(feed.name) +
            "\" title=\"" +
            esc(feed.name) +
            "\" xmlUrl=\"" +
            esc(target.xmlUrl) +
            "\" htmlUrl=\"" +
            esc(target.htmlUrl) +
            "\"" +
            description +
            "/>"
          );
        })
        .join("\n");
      return (
        "    <outline text=\"" +
        esc(category) +
        "\" title=\"" +
        esc(category) +
        "\">\n" +
        outlines +
        "\n    </outline>"
      );
    })
    .join("\n");
  return (
    "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n" +
    "<opml version=\"2.0\">\n" +
    "  <head>\n" +
    "    <title>HA News feeds</title>\n" +
    "    <ownerName>HA News</ownerName>\n" +
    "    <docs>https://hanews.org/feeds</docs>\n" +
    "  </head>\n" +
    "  <body>\n" +
    groups +
    "\n  </body>\n" +
    "</opml>\n"
  );
}

export function finish(request, body, contentType, cacheControl, cacheState) {
  const headers = {
    "Content-Type": contentType,
    "Cache-Control": cacheControl,
    "CDN-Cache-Control": cacheControl,
    "X-Content-Type-Options": "nosniff",
    "X-Feeds-Cache": cacheState || "static",
  };
  if (request.method === "HEAD") return new Response(null, { status: 200, headers });
  return new Response(body, { status: 200, headers });
}

export function methodNotAllowed() {
  return new Response("Method not allowed", {
    status: 405,
    headers: { Allow: "GET, HEAD", "Cache-Control": "no-store" },
  });
}

export function formatAst(iso, withYear) {
  if (!iso) return "Seen";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Seen";
  const options = {
    timeZone: AST,
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  };
  if (withYear !== false) options.year = "numeric";
  const formatted = new Intl.DateTimeFormat("en-US", options)
    .format(date)
    .replace(/[\u202f\u00a0]/g, " ");
  return formatted + " AST";
}

export function formatDateline(date) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: AST,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function esc(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, (ch) => {
    if (ch === "&") return "&amp;";
    if (ch === "<") return "&lt;";
    if (ch === ">") return "&gt;";
    if (ch === '"') return "&quot;";
    return "&#39;";
  });
}

function signupDialog() {
  return (
    "  <dialog class=\"signup-modal\" aria-labelledby=\"signup-modal-title\">\n" +
    "    <form class=\"signup-modal__close\" method=\"dialog\">\n" +
    "      <div class=\"cf-turnstile\" data-sitekey=\"0x4AAAAAAFXNHNNq9PO5vjk5\" data-appearance=\"interaction-only\"></div>\n" +
    "      <button type=\"submit\" aria-label=\"Close\">×</button>\n" +
    "    </form>\n" +
    "    <form class=\"signup-modal__body sub-form\" action=\"/subscribe\" method=\"post\">\n" +
    "      <p class=\"signup-modal__kicker\">The Briefing</p>\n" +
    "      <h2 id=\"signup-modal-title\" class=\"signup-modal__title\">Get the HA briefing in your inbox</h2>\n" +
    "      <p class=\"signup-modal__text\">Home Assistant, Matter, Thread, ESPHome and local-first devices — the daily brief, with signal and primary sources.</p>\n" +
    "      <label class=\"signup-modal__field\">\n" +
    "        <span>Name</span>\n" +
    "        <input type=\"text\" name=\"name\" required autocomplete=\"name\" maxlength=\"80\" placeholder=\"Name\">\n" +
    "      </label>\n" +
    "      <label class=\"signup-modal__field\">\n" +
    "        <span>Email</span>\n" +
    "        <input type=\"email\" name=\"email\" required autocomplete=\"email\" placeholder=\"you@example.com\">\n" +
    "      </label>\n" +
    "      <label class=\"signup-modal__field\">\n" +
    "        <span>Phone</span>\n" +
    "      </label>\n" +
    "      <div class=\"cf-turnstile\" data-sitekey=\"0x4AAAAAAFXNHNNq9PO5vjk5\" data-appearance=\"interaction-only\"></div>\n" +
    "      <button type=\"submit\" class=\"signup-modal__submit\">Subscribe</button>\n" +
    "      <p class=\"signup-modal__fine\">We'll email a confirm link. Unsubscribe anytime.</p>\n" +
    "      <p class=\"sub-status\" role=\"status\"></p>\n" +
    "    </form>\n" +
    "  </dialog>\n"
  );
}

function slug(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function compareItems(a, b) {
  if (a.date && b.date && a.date !== b.date) return a.date < b.date ? 1 : -1;
  if (a.date && !b.date) return -1;
  if (!a.date && b.date) return 1;
  return 0;
}

function isFeedDocument(xml) {
  const head = xml.slice(0, 8000).toLowerCase();
  return head.includes("<rss") || head.includes("<feed") || head.includes("<rdf");
}

function extractBlocks(xml, tag) {
  const blocks = [];
  const closeToken = "</" + tag + ">";
  let from = 0;
  while (blocks.length < 20) {
    const start = indexOfTag(xml, tag, from);
    if (start === -1) break;
    const end = indexOfOutsideCdata(xml, closeToken, start, true);
    if (end === -1) break;
    blocks.push(xml.slice(start, end + closeToken.length));
    from = end + closeToken.length;
  }
  return blocks;
}

function indexOfTag(xml, tag, from) {
  const needle = "<" + tag;
  let pos = from;
  while (pos < xml.length) {
    const start = indexOfOutsideCdata(xml, needle, pos, true);
    if (start === -1) return -1;
    const next = xml[start + needle.length];
    if (next === ">" || next === "/" || /\s/.test(next || "")) return start;
    pos = start + needle.length;
  }
  return -1;
}

function indexOfOutsideCdata(xml, token, from, caseInsensitive) {
  const hay = caseInsensitive ? xml.toLowerCase() : xml;
  const needle = caseInsensitive ? token.toLowerCase() : token;
  let pos = from;
  while (pos < xml.length) {
    const cdata = xml.indexOf("<![CDATA[", pos);
    const found = hay.indexOf(needle, pos);
    if (found === -1) return -1;
    if (cdata !== -1 && cdata < found) {
      const end = xml.indexOf("]]>", cdata + 9);
      if (end === -1) return -1;
      pos = end + 3;
      continue;
    }
    return found;
  }
  return -1;
}

function walkElements(xml, localName, limit) {
  const want = localName.toLowerCase();
  const found = [];
  const max = limit || 40;
  let i = 0;
  while (i < xml.length && found.length < max) {
    if (xml.startsWith("<![CDATA[", i)) {
      const end = xml.indexOf("]]>", i + 9);
      i = end === -1 ? xml.length : end + 3;
      continue;
    }
    if (xml.startsWith("<!--", i)) {
      const end = xml.indexOf("-->", i + 4);
      i = end === -1 ? xml.length : end + 3;
      continue;
    }
    if (xml[i] !== "<" || xml[i + 1] === "/" || xml[i + 1] === "?" || xml[i + 1] === "!") {
      i += 1;
      continue;
    }
    const nameStart = i + 1;
    let j = nameStart;
    while (j < xml.length && /[A-Za-z0-9_.:-]/.test(xml[j])) j += 1;
    const full = xml.slice(nameStart, j);
    const local = (full.includes(":") ? full.slice(full.lastIndexOf(":") + 1) : full).toLowerCase();
    const gt = xml.indexOf(">", j);
    if (gt === -1) break;
    const openTag = xml.slice(i, gt + 1);
    if (local !== want) {
      i = gt + 1;
      continue;
    }
    if (xml[gt - 1] === "/") {
      found.push({ attrs: openTag, text: "" });
      i = gt + 1;
      continue;
    }
    const close = "</" + full + ">";
    const end = indexOfOutsideCdata(xml, close, gt + 1, true);
    if (end === -1) break;
    found.push({ attrs: openTag, text: xml.slice(gt + 1, end) });
    i = end + close.length;
  }
  return found;
}

function attr(tag, name) {
  const re = new RegExp("\\b" + name + "\\s*=\\s*(\"([^\"]*)\"|'([^']*)')", "i");
  const match = String(tag || "").match(re);
  if (!match) return "";
  return decodeXml(match[2] != null ? match[2] : match[3] || "");
}

function toPlain(raw) {
  let text = unwrapCdata(String(raw || ""));
  text = decodeXml(text);
  if (text.includes("&lt;") || text.includes("&amp;") || text.includes("&#")) text = decodeXml(text);
  text = text.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ");
  text = text.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ");
  text = text.replace(/<[^>]+>/g, " ");
  text = decodeXml(text);
  return cleanText(text);
}

function tidyExcerpt(text) {
  let cleaned = text
    .replace(/\bRead full topic\b\.?/gi, " ")
    .replace(/\b\d+\s+posts?\s+-\s+\d+\s+participants?\b/gi, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\s*submitted by\s+\/?u\/\S+[\s\S]*$/i, " ")
    .replace(/\[link\]|\[comments\]/gi, " ");
  cleaned = cleanText(cleaned);
  if (/^submitted by\b/i.test(cleaned) || cleaned.length < 20) return "";
  return cleaned;
}

function isReddit(url) {
  try {
    return isRedditHost(new URL(url).host);
  } catch (err) {
    return false;
  }
}

function isRedditHost(host) {
  return host === "reddit.com" || host === "www.reddit.com" || String(host || "").endsWith(".reddit.com");
}

function unwrapCdata(text) {
  const wrapped = text.match(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/);
  if (wrapped) return wrapped[1];
  return text.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
}

function decodeXml(text) {
  return String(text).replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, (all, ent) => {
    if (ent === "amp") return "&";
    if (ent === "lt") return "<";
    if (ent === "gt") return ">";
    if (ent === "quot") return "\"";
    if (ent === "apos") return "'";
    const code =
      ent[1] === "x" || ent[1] === "X" ? parseInt(ent.slice(2), 16) : parseInt(ent.slice(1), 10);
    if (!Number.isFinite(code) || code < 0 || code > 0x10ffff) return all;
    try {
      return String.fromCodePoint(code);
    } catch (err) {
      return all;
    }
  });
}

function cleanText(text) {
  return String(text || "")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function clip(text, max) {
  if (!text || text.length <= max) return text || "";
  let cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  if (space >= max - 80) cut = cut.slice(0, space);
  cut = cut.replace(/[.,;:!\-–—\s]+$/, "");
  if (cut.length > max - 1) cut = cut.slice(0, max - 1).replace(/[.,;:!\-–—\s]+$/, "");
  return cut + "…";
}

function safeUrl(value, base) {
  const raw = cleanText(value);
  if (!raw) return "";
  try {
    const url = base ? new URL(raw, base) : new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    return url.href;
  } catch (err) {
    return "";
  }
}

async function readText(response, maxBytes) {
  if (!response.body || !response.body.getReader) {
    const text = await response.text();
    return text.slice(0, maxBytes);
  }
  const reader = response.body.getReader();
  const chunks = [];
  let received = 0;
  try {
    while (received < maxBytes) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value || !value.byteLength) continue;
      const room = maxBytes - received;
      if (value.byteLength > room) {
        chunks.push(value.subarray(0, room));
        received += room;
        break;
      }
      chunks.push(value);
      received += value.byteLength;
    }
  } finally {
    try {
      await reader.cancel();
    } catch (err) {
      /* already consumed */
    }
  }
  const buf = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    buf.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(buf);
}

async function cancelBody(response) {
  try {
    if (response.body && response.body.cancel) await response.body.cancel();
  } catch (err) {
    /* ignore */
  }
}

function sleep(ms) {
  if (!ms) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let cursor = 0;
  const workers = Math.min(limit, items.length) || 0;
  async function worker() {
    for (;;) {
      const index = cursor;
      cursor += 1;
      if (index >= items.length) return;
      out[index] = await fn(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: workers }, () => worker()));
  return out;
}
