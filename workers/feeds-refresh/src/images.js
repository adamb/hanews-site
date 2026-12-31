// Image lookup for the hourly refresh. Never called from a page request.
// Feed images are already on the item. This fills the rest from og:image,
// at most 40 newest articles, and remembers the result in KV.

import { safeImageUrl } from "../../../functions/_feeds.js";

export const IMAGE_KEY = "feeds:images";
const OG_LIMIT = 40;
const OG_TIMEOUT_MS = 4000;
const OG_CONCURRENCY = 4;
const MISS_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const CACHE_CAP = 2000;
const PAGE_BYTES = 80000;

export async function attachImages(env, feeds, fetchImpl = fetch) {
  const cache = await readCache(env);
  const now = Date.now();
  const missing = [];
  for (const feed of feeds || []) {
    if (feed.intake === "discourse" || isRedditFeed(feed) || isLowPriorityFeed(feed)) continue;
    for (const item of feed.items || []) {
      if (item.topic === "shelf" || item.topic === "forums") continue;
      if (item.image && safeImageUrl(item.image)) continue;
      const cached = cache[item.url];
      // Older image caches can contain logos and avatars. Let the lookup
      // replace those entries with a usable image or a cached miss.
      if (cached && safeImageUrl(cached.image)) {
        cached.seen = now;
        item.image = cached.image;
        continue;
      }
      if (cached) cached.seen = now;
      if (cached && !cached.image && now - cached.at < MISS_TTL_MS) continue;
      if (!/^https:\/\//i.test(item.url || "")) continue;
      missing.push(item);
    }
  }
  missing.sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  const batch = missing.slice(0, OG_LIMIT);
  let cursor = 0;
  async function worker() {
    for (;;) {
      const index = cursor;
      cursor += 1;
      if (index >= batch.length) return;
      const item = batch[index];
      const image = await fetchOgImage(item.url, fetchImpl);
      cache[item.url] = { image: image || "", at: now, seen: now };
      if (image) item.image = image;
    }
  }
  await Promise.all(Array.from({ length: Math.min(OG_CONCURRENCY, batch.length) }, () => worker()));
  await writeCache(env, cache);
  return { lookedUp: batch.length };
}

function isLowPriorityFeed(feed) {
  return !!feed && (feed.priority === "low" || feed.status === "deprioritize");
}

function isRedditFeed(feed) {
  const intake = (feed && (feed.intake || feed.type)) || "";
  if (intake === "arctic-shift") return true;
  return /reddit\.com|arctic-shift\.photon-reddit\.com/i.test(String((feed && feed.feed_url) || ""));
}

async function readCache(env) {
  try {
    if (!env || !env.SUBSCRIBERS || typeof env.SUBSCRIBERS.get !== "function") return {};
    const raw = await env.SUBSCRIBERS.get(IMAGE_KEY, "json");
    if (raw && typeof raw === "object") return raw;
    if (typeof raw === "string" && raw) return JSON.parse(raw);
  } catch (err) {
    return {};
  }
  return {};
}

async function writeCache(env, cache) {
  const entries = Object.entries(cache);
  if (entries.length > CACHE_CAP) {
    entries.sort((a, b) => (b[1].seen || b[1].at || 0) - (a[1].seen || a[1].at || 0));
    cache = Object.fromEntries(entries.slice(0, CACHE_CAP));
  }
  await env.SUBSCRIBERS.put(IMAGE_KEY, JSON.stringify(cache));
}

async function fetchOgImage(pageUrl, fetchImpl) {
  try {
    const res = await fetchImpl(pageUrl, {
      method: "GET",
      redirect: "follow",
      headers: {
        "User-Agent": "HANewsBot/1.0 (+https://hanews.org/feeds)",
        Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
      },
      signal: AbortSignal.timeout(OG_TIMEOUT_MS),
    });
    if (!res.ok) {
      if (res.body && res.body.cancel) await res.body.cancel();
      return "";
    }
    const type = (res.headers.get("content-type") || "").toLowerCase();
    if (type && !type.includes("html") && !type.includes("xml")) {
      if (res.body && res.body.cancel) await res.body.cancel();
      return "";
    }
    const html = await readHead(res);
    return pickMetaImage(html, pageUrl);
  } catch (err) {
    return "";
  }
}

async function readHead(response) {
  if (!response.body || !response.body.getReader) {
    const text = await response.text();
    return text.slice(0, PAGE_BYTES);
  }
  const reader = response.body.getReader();
  const chunks = [];
  let received = 0;
  try {
    while (received < PAGE_BYTES) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      chunks.push(value);
      received += value.byteLength;
    }
  } finally {
    try {
      await reader.cancel();
    } catch (err) {
      /* already closed */
    }
  }
  const buf = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    const slice = chunk.byteLength > buf.length - offset ? chunk.subarray(0, buf.length - offset) : chunk;
    buf.set(slice, offset);
    offset += slice.byteLength;
    if (offset >= buf.length) break;
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(buf);
}

export function pickMetaImage(html, pageUrl) {
  const tags = String(html || "").match(/<meta\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const key = (
      /(?:property|name)\s*=\s*("([^"]*)"|'([^']*)')/i.exec(tag)?.[2] ||
      /(?:property|name)\s*=\s*("([^"]*)"|'([^']*)')/i.exec(tag)?.[3] ||
      ""
    ).toLowerCase();
    if (key !== "og:image" && key !== "og:image:url" && key !== "twitter:image" && key !== "twitter:image:src") {
      continue;
    }
    const content =
      /content\s*=\s*"([^"]*)"/i.exec(tag)?.[1] || /content\s*=\s*'([^']*)'/i.exec(tag)?.[1] || "";
    const url = safeImageUrl(content, pageUrl);
    if (url) return url;
  }
  return "";
}

function decode(value) {
  return String(value || "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .trim();
}
