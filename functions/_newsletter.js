import { faviconLinks } from "./_favicons.js";
import { featured } from "../data/guides.mjs";
import { isForumPost } from "./_forums.js";
import { excludedRadio, excludedVideo, industry, isShort, practical } from "./_editorial.js";
import { esc, filterStoryImages, formatDateline, isLowPriority, readFeedsKv, restoreEnclosureStories, safeImageUrl, videoIndex } from "./_feeds.js";
import { classifyItem, TOPIC_GROUPS } from "./feed-topics.js";

const timeZone = "America/Puerto_Rico";
const topics = TOPIC_GROUPS.filter(({ id }) => !["smart-home", "community"].includes(id));
const footer = "DRAFT for Adam’s review only. This was not sent to subscribers.";

function storyUrl(value) {
  try {
    const url = new URL(value);
    if (["https:", "http:"].includes(url.protocol) && !url.username && !url.password) return url.href;
  } catch {}
  return "";
}

const historyDays = 14;
const weeklyLimit = 12;

function urlKey(value) {
  const href = storyUrl(value);
  if (!href) return "";
  const url = new URL(href);
  for (const name of [...url.searchParams.keys()]) {
    if (/^utm_/i.test(name)) url.searchParams.delete(name);
  }
  url.searchParams.sort();
  return url.origin + url.pathname.replace(/\/+$/, "") + url.search;
}

function cappedTitle(value) {
  return Array.from(value.trim()).slice(0, 256).join("");
}

function titleKey(value) {
  if (typeof value !== "string") return "";
  const title = cappedTitle(value).normalize("NFKC").toLowerCase().trim();
  const key = title.replace(/&/g, " and ").replace(/[^\p{L}\p{N}\p{M}]+/gu, " ").trim();
  return key || title;
}

const securityNews = /\b(?:hacks?|hacked|hacking|vulnerabilit(?:y|ies)|exploits?|exploited|security advisor(?:y|ies)|CVE-\d+|stop using)\b/i;
const announcements = /\b(?:distributors?|distribution agreements?|partnerships?|partners with|announces?|announcements?|launch(?:es|ed)?|unveils?|introducing)\b/i;
const guides = featured.filter(guide => guide && /^[a-z0-9-]+$/.test(guide.slug) &&
  !excludedRadio.test(guide.topic) && !excludedRadio.test(guide.title));

function dailyGuides(date) {
  const start = Math.floor(Date.parse(date) / 86400000) * 2;
  return guides.slice(0, 2).map((_, offset) => {
    const { slug, title } = guides[(start + offset) % guides.length];
    return { title, url: "https://hanews.org/" + slug, source: "HA News" };
  });
}

function leadImage(value) {
  const image = safeImageUrl(value);
  if (!image) return "";
  const { hostname, pathname } = new URL(image);
  if (/^(avatars\d*\.githubusercontent|opengraph\.githubassets)\./i.test(hostname) ||
      /(?:^|[./_-])(?:logos?|banner|daily-og)(?:[./_-]|$)/i.test(pathname) ||
      /\/(?:user_avatar|avatars?|emoji|emojis)\/|\.(?:webp|avif)$/i.test(pathname)) return "";
  return image;
}

function excerptText(value) {
  const raw = String(value || "").trim();
  const clean = raw.replace(/(?:https?:\/\/|www\.)\S+/gi, " ").replace(/\s+/g, " ").trim();
  if (clean.length < raw.length / 2 ||
      /\b(?:hire me|post on the forums?|subscribe to|sponsored by|affiliate links?|use (?:my |promo )?code|support (?:me|the channel)|join my|follow me)\b/i.test(clean)) return "";
  const chars = Array.from(clean);
  if (chars.length <= 240) return chars.join("");
  const prefix = chars.slice(0, 239).join("");
  const words = /\s/u.test(chars[239]) ? prefix : prefix.replace(/\S+$/u, "");
  return (words || prefix).trimEnd() + "…";
}

function videoDate(value) {
  return typeof value === "string" && Number.isFinite(Date.parse(value)) ? value : "";
}

// A roundup can revisit daily picks even after they leave the feeds.
// For older records, recover publication dates before falling back to the issue date.
function archivedVideos(history, week, { matches, videos }) {
  const current = new Map(videos.map(item => [urlKey(item.url), item]));
  const archived = [];
  for (const [day, entries] of Object.entries(history)) {
    if (!roundupDay(day, week)) continue;
    for (const entry of entries) {
      if (!matches(entry)) continue;
      const original = current.get(urlKey(entry.url));
      const fallback = day === week.sunday ? week.end : day;
      archived.push({
        ...original, ...entry,
        title: entry.title || original?.title,
        source: entry.source || original?.source,
        image: entry.image || original?.image,
        excerpt: entry.excerpt || original?.excerpt,
        // Midnight in Puerto Rico is never later than today's preview.
        date: videoDate(entry.date) || videoDate(original?.date) || fallback + "T00:00:00-04:00",
      });
    }
  }
  return archived;
}

function feedStories(aggregate, now, previous, week, index, history) {
  const groups = Array.isArray(aggregate?.page?.groups) ? aggregate.page.groups : [];
  const feeds = Array.isArray(aggregate?.feeds) ? aggregate.feeds : [];
  const low = new Set(feeds.filter(isLowPriority).map(feed => feed.name));
  const cutoff = now.getTime() - 7 * 86400000;
  const stories = [];
  const pools = topics.map(({ id }) => ({ id, items: groups.find(group => group?.id === id)?.items }));
  pools.push({ id: "videos", items: index.videos });
  if (week) pools.push({ id: "videos", items: archivedVideos(history, week, index), revisit: true });
  for (const { id, items, revisit } of pools) {
    if (!Array.isArray(items)) continue;
    for (const item of items) {
      const title = typeof item?.title === "string" ? item.title.trim() : "";
      if (!title || (id !== "videos" && index.matches(item)) || isForumPost(item) || excludedRadio.test(title) ||
          securityNews.test(title) || announcements.test(title) || industry.test(title) ||
          low.has(item.source) || isLowPriority(item) || item.topic === "shelf") continue;
      const url = storyUrl(item.url);
      const timestamp = Date.parse(item.date) || 0;
      if (!url || timestamp > now.getTime() + 3600000) continue;

      // Current videos already passed videoIndex. Archived picks may predate the filter.
      if (revisit && excludedVideo(item)) continue;
      if (id !== "videos" && isShort(item)) continue;

      if (week) {
        if (!timestamp || timestamp > now.getTime()) continue;
        const published = new Date(timestamp).toLocaleDateString("sv-SE", { timeZone });
        // Daily picks qualify by issue date, but don't revive uploads
        // older than the newsletter's 14-day history window.
        if (published > week.end) continue;
        if (revisit ? timestamp < now.getTime() - historyDays * 86400000 : published < week.start) continue;
      }
      const link = urlKey(url);
      const headline = titleKey(title);
      if (!revisit && (previous.has(link) || previous.has(headline))) continue;
      const image = leadImage(item.image);
      // A useful title can outweigh two days of age. Art is a smaller bonus.
      const bonus = timestamp >= cutoff ? (practical.test(title) ? 48 : 0) + (image ? 12 : 0) : 0;
      stories.push({
        ...item, id, title, url, image, score: timestamp + bonus * 3600000,
        link, headline,
      });
    }
  }
  return stories;
}

function dailySections(stories) {
  stories.sort((a, b) => b.score - a.score);
  const seen = new Set();
  const counts = new Map();
  function pick(pool, limit, perSource, perTopic = Infinity, picks = []) {
    for (const item of pool) {
      const { headline, link } = item;
      const total = counts.get(item.source) || 0;
      const here = picks.filter(pick => pick.source === item.source).length;
      if (seen.has(headline) || seen.has(link) || total >= 3 || here >= perSource) continue;
      const topicCount = picks.filter(pick => pick.id === item.id).length;
      if (topicCount >= perTopic) continue;
      seen.add(headline);
      seen.add(link);
      counts.set(item.source, total + 1);
      picks.push(item);
      if (picks.length === limit) break;
    }
    return picks;
  }

  const top = [];
  // Relax diversity only when there are too few distinct topics or sources.
  for (const [sourceLimit, topicLimit] of [[1, 2], [1, Infinity], [2, Infinity]]) {
    if (top.length === 4) break;
    pick(stories, 4, sourceLimit, topicLimit, top);
  }
  return [
    { name: "Top stories", items: top, featured: true },
    ...topics.map(({ id, name }) => ({ name, items: pick(stories.filter(s => s.id === id), 2, 2) })),
  ].filter(section => section.items.length);
}

// Use UTC only for calendar arithmetic on a Puerto Rico date. Sunday
// covers the seven completed days. Midweek previews include today so far.
function roundupWeek(date, forceWeekly) {
  const sunday = new Date(date).getUTCDay() === 0;
  if (!sunday && !forceWeekly) return null;
  const end = Date.parse(date) - (sunday ? 86400000 : 0);
  const start = end - 6 * 86400000;
  const label = ms => new Date(ms).toLocaleDateString("en-US", {
    timeZone: "UTC", month: "short", day: "numeric",
  });
  return {
    sunday: sunday ? date : null,
    start: new Date(start).toISOString().slice(0, 10),
    end: new Date(end).toISOString().slice(0, 10),
    range: label(start) + " - " + label(end),
  };
}

function roundupDay(day, week) {
  return day === week.sunday ||
    (day >= week.start && day <= week.end && new Date(day).getUTCDay() !== 0);
}

function weeklySections(stories, history, week, matchesVideo) {
  // Rank practical, illustrated articles above routine updates. Give
  // prior daily picks a small advantage without crowding out new guides.
  const candidates = [];
  function add(item, day, sent) {
    const quality = (practical.test(item.title) ? 4 : 0) + (item.image ? 2 : 0)
      + (item.top ? 2 : 0) + (sent ? 1 : 0);
    candidates.push({ ...item, quality, day });
  }
  for (const [day, entries] of Object.entries(history)) {
    // A second Sunday preview or manual send can still show today's picks.
    if (!roundupDay(day, week)) continue;
    for (const entry of entries) {
      if (!entry.title || matchesVideo(entry) || isForumPost(entry) || !topics.some(topic => topic.id === entry.topic)) continue;
      add({ ...entry, image: leadImage(entry.image), id: entry.topic, link: urlKey(entry.url), headline: titleKey(entry.title) }, day, true);
    }
  }
  for (const item of stories) add(item, new Date(item.date).toLocaleDateString("sv-SE", { timeZone }), false);

  // Interleave equally rated stories across days, independent of feed order.
  candidates.sort((a, b) => a.headline.length - b.headline.length ||
    a.headline.localeCompare(b.headline) || a.link.localeCompare(b.link));
  const counts = new Map();
  for (const item of candidates) {
    const key = item.day + "/" + item.quality;
    item.round = counts.get(key) || 0;
    counts.set(key, item.round + 1);
  }
  candidates.sort((a, b) => b.quality - a.quality || a.round - b.round);

  const picks = [];
  const seen = new Set();
  for (const [perTopic, perSource] of [[1, 1], [2, 1], [4, 2], [weeklyLimit, weeklyLimit]]) {
    for (const item of candidates) {
      if (picks.length >= weeklyLimit) break;
      if (seen.has(item.link) || seen.has(item.headline)) continue;
      if (picks.filter(p => p.id === item.id).length >= perTopic ||
          picks.filter(p => p.source === item.source).length >= perSource) continue;
      seen.add(item.link);
      seen.add(item.headline);
      picks.push(item);
    }
  }
  return topics.map(({ id, name }) => ({
    name, featured: true, items: picks.filter(item => item.id === id),
  })).filter(section => section.items.length);
}

function storyRecord(item) {
  const image = leadImage(item.image);
  const excerpt = excerptText(item.excerpt);
  return {
    url: storyUrl(item.url),
    title: cappedTitle(item.title),
    source: String(item.source || "").slice(0, 160),
    image: image.length <= 2048 ? image : "",
    topic: item.id,
    ...(item.id === "videos" && videoDate(item.date) && { date: item.date }),
    ...(item.top === true && { top: true }),
    ...(excerpt && { excerpt }),
  };
}

export function buildDraft(aggregate, now = new Date(), previous = new Set(), history = {}, forceWeekly = false) {
  const localDate = localClock(now).date;
  const week = roundupWeek(localDate, forceWeekly);
  aggregate = filterStoryImages(aggregate);
  const index = videoIndex(aggregate, { forDraft: true });
  aggregate = restoreEnclosureStories(aggregate, index.matches);
  const pool = feedStories(aggregate, now, previous, week, index, history);
  const news = pool.filter(item => item.id !== "videos");
  const sections = week ? weeklySections(news, history, week, index.matches) : dailySections(news);
  const stories = sections.flatMap(section => section.items.map(item =>
    storyRecord({ ...item, top: week ? item.top : section.featured })
  ));
  const candidates = pool.filter(item => item.id === "videos");
  candidates.sort((a, b) => b.score - a.score);
  const seen = new Set(stories.flatMap(item => [urlKey(item.url), titleKey(item.title)]));
  const videos = [];
  const channels = new Set();
  for (const item of candidates) {
    const channel = typeof item.source === "string" ? item.source.trim() : "";
    if (seen.has(item.link) || seen.has(item.headline) || channels.has(channel)) continue;
    if (channel) channels.add(channel);
    videos.push(item);
    seen.add(item.link);
    seen.add(item.headline);
    if (videos.length === 3) break;
  }
  let quiet = "";
  if (week && !stories.length) quiet = "It was a quiet week. There are no stories to round up.";
  if (!week && stories.length <= 2) quiet = "It was a quiet day. " + (stories.length
    ? "Here’s what’s new." : "There are no new stories today.");
  stories.push(...videos.map(storyRecord));
  if (guides.length) sections.push({ name: "From our guides", items: dailyGuides(localDate) });
  if (videos.length) sections.push({ name: "Videos", items: videos });
  const day = now.toLocaleDateString("en-US", {
    timeZone, weekday: "short", month: "short", day: "numeric",
  }).replace(/,/g, "");
  const date = week ? "Best of the week · " + week.range : formatDateline(now);
  const subject = week ? "HA News best of the week: " + week.range : "HA News draft for " + day;
  const text = ["HA News", date];
  if (quiet) text.push("", quiet);
  const font = "font-family:Arial,sans-serif;font-size:16px;line-height:24px";
  const rows = sections.map(({ name, items, featured }) => {
    text.push("", name);
    const stories = items.map(({ title, source, excerpt, url, image }) => {
      const summary = featured ? excerptText(excerpt) : "";
      text.push("", [title, source, summary, url].filter(Boolean).join("\n"));
      return `<tr><td style="${font};padding:12px 24px">
        ${featured && image ? `<img src="${esc(image)}" alt="" width="592" style="display:block;width:100%;max-width:592px;height:auto;margin-bottom:10px">` : ""}
        <a style="font-family:Georgia,serif;font-weight:bold;font-size:${featured ? 22 : 17}px;line-height:${featured ? 29 : 23}px;color:#164a61" href="${esc(url)}">${esc(title)}</a>
        <div style="font-size:13px;color:#56646b">${esc(source)}</div>
        ${summary ? `<div style="margin-top:6px">${esc(summary)}</div>` : ""}
      </td></tr>`;
    }).join("");
    return `<tr><td style="${font};padding:20px 24px 4px;border-top:2px solid #193440;font-size:19px"><strong>${esc(name)}</strong></td></tr>${stories}`;
  }).join("");
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
    <body style="margin:0;background:#f5f4ef">
    <table role="presentation" width="100%" bgcolor="#f5f4ef" cellpadding="0" cellspacing="0"><tr><td align="center" style="${font}">
    <!--[if mso]><table role="presentation" width="640" cellpadding="0" cellspacing="0"><tr><td><![endif]-->
    <table bgcolor="#ffffff" role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;margin:auto;background:white;text-align:left;color:#193440">
    <tr><td style="${font};padding:24px;background:#193440;color:white"><strong style="font-family:Georgia,serif;font-weight:bold;font-size:34px;line-height:40px">HA News</strong><br>${esc(date)} · DRAFT</td></tr>
    ${quiet ? `<tr><td style="${font};padding:20px 24px">${esc(quiet)}</td></tr>` : ""}
    ${rows}<tr><td style="${font};padding:24px;background:#e8eef0;font-size:14px">${footer}</td></tr></table>
    <!--[if mso]></td></tr></table><![endif]-->
    </td></tr></table></body></html>`;
  return { stories, urls: stories.map(story => urlKey(story.url)), subject, html, text: [...text, "", footer].join("\n") };
}

async function readRecord(kv, key) {
  const raw = await kv.get(key);
  try {
    const record = typeof raw === "string" ? JSON.parse(raw) : raw;
    return record && typeof record === "object" && !Array.isArray(record) ? record : null;
  } catch {
    return null;
  }
}

// Older drafts only recorded URLs. Recover titles even from feeds outside
// the current selection, without writing anything during a preview.
function feedRecords(aggregate) {
  const records = new Map();
  const { videos, matches } = videoIndex(aggregate);
  for (const groups of [[{ id: "videos", items: videos }], aggregate?.page?.groups, aggregate?.feeds]) {
    if (!Array.isArray(groups)) continue;
    for (const group of groups) {
      if (!Array.isArray(group?.items)) continue;
      for (const item of group.items) {
        const url = urlKey(item?.url);
        if (!url || typeof item.title !== "string" || !item.title.trim() || records.has(url)) continue;
        const feed = groups === aggregate.feeds ? group : undefined;
        const id = matches(item, feed) ? "videos" : group.id || item.topic || classifyItem(item, group);
        records.set(url, storyRecord({ ...item, id, source: item.source || group.name }));
      }
    }
  }
  return records;
}

// The first send of a new day appends its bucket after older days.
// Two MiB leaves room for many more than the usual few hundred stories.
function serializeHistory(history) {
  const encoder = new TextEncoder();
  // Reserve space for the outer object and each "YYYY-MM-DD":[] bucket.
  let remaining = 2 * 1024 * 1024 - 2 - 16 * (historyDays + 1);
  const kept = {};
  for (const day of Object.keys(history).sort().reverse()) {
    const entries = history[day];
    const items = [];
    for (const entry of entries) {
      const size = encoder.encode(JSON.stringify(entry)).length + 1;
      if (size > remaining) continue;
      remaining -= size;
      items.push(entry);
    }
    if (items.length) kept[day] = items;
  }
  return JSON.stringify(kept);
}

async function prepareDraft(env, now, forceWeekly = false) {
  const [aggregate, stored] = await Promise.all([
    readFeedsKv(env).then(filterStoryImages), readRecord(env.SUBSCRIBERS, "newsletter:history"),
  ]);
  const { date } = localClock(now);
  if (!Array.isArray(aggregate?.page?.groups) && !roundupWeek(date, forceWeekly)) {
    return { draft: null, history: {} };
  }
  const history = {};
  let records;
  const previous = new Set();
  for (let days = 0; days <= historyDays; days++) {
    const day = new Date(Date.parse(date) - days * 86400000).toISOString().slice(0, 10);
    if (!Array.isArray(stored?.[day])) continue;
    history[day] = [];
    for (const entry of stored[day]) {
      const url = urlKey(typeof entry === "string" ? entry : entry?.url);
      if (!url) continue;
      let record;
      if (typeof entry?.title === "string" && entry.title && entry.topic) {
        record = storyRecord({ ...entry, id: entry.topic });
      } else {
        records ??= feedRecords(aggregate);
        record = records.get(url) || { url };
        if (!record.title && typeof entry?.title === "string") record.title = cappedTitle(entry.title);
      }
      previous.add(url);
      if (record.title) previous.add(titleKey(record.title));
      history[day].push(record);
    }
  }
  const draft = buildDraft(aggregate, now, previous, history, forceWeekly);
  // A weekly edition can still use archived stories during a feed outage.
  if (!Array.isArray(aggregate?.page?.groups) && !draft.stories.length) return { draft: null, history };
  return { draft, history };
}

export async function previewDraft(env, now = new Date(), edition) {
  const { draft } = env.SUBSCRIBERS ? await prepareDraft(env, now, edition === "weekly") : {};
  const unavailable = env.SUBSCRIBERS ? "Draft unavailable. Feed data could not be read."
    : "Draft unavailable. Feed storage is not connected.";
  // Only the browser preview needs site assets. Leave outgoing email unchanged.
  const html = draft ? draft.html.replace("</head>", faviconLinks + "</head>")
    : `<!doctype html><html><head>${faviconLinks}</head><body>${unavailable}</body></html>`;
  return new Response(html, {
    status: draft ? 200 : 503,
    headers: {
      "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow", "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer", "Content-Security-Policy": "default-src 'none'; img-src 'self' https:; manifest-src 'self'; style-src 'unsafe-inline'",
    },
  });
}

export function localClock(now) {
  const date = now.toLocaleDateString("sv-SE", { timeZone });
  const hour = Number(now.toLocaleTimeString("en-GB", { timeZone, hour: "2-digit", hourCycle: "h23" }));
  return { date, hour };
}

function validAttempt(record) {
  return typeof record?.ok === "boolean" && typeof record.time === "string" &&
    Number.isFinite(Date.parse(record.time)) && record.date === localClock(new Date(record.time)).date;
}

export async function newsletterState(kv, now) {
  const { date, hour } = localClock(now);
  const sentKey = "newsletter:sent:" + date;
  const [settings, attempt, success, marker] = await Promise.all([
    readRecord(kv, "newsletter:settings"), readRecord(kv, "newsletter:last"),
    readRecord(kv, "newsletter:lastOk"), kv.get(sentKey),
  ]);
  const last = validAttempt(attempt) ? attempt : null;
  const savedOk = validAttempt(success) && success.ok ? success : null;
  const lastOk = last?.ok && (!savedOk || last.time >= savedOk.time) ? last : savedOk;
  const configured = settings?.sendHourLocal;
  return {
    date, hour, sentKey, last, lastOk, sentToday: !!marker || lastOk?.date === date,
    enabled: settings?.enabled !== false,
    sendHourLocal: Number.isInteger(configured) && configured >= 0 && configured <= 23 ? configured : 7,
  };
}

export async function sendDraft(env, mode, now = new Date()) {
  const kv = env.SUBSCRIBERS;
  const state = await newsletterState(kv, now);
  if (mode === "scheduled") {
    if (!state.enabled) return { sent: false, reason: "disabled" };
    if (state.hour < state.sendHourLocal) return { sent: false, reason: "wrong-hour" };
    if (state.sentToday) return { sent: false, reason: "already-sent" };
  } else if (mode !== "manual") {
    return { sent: false, reason: "invalid-mode" };
  }

  const { draft, history } = await prepareDraft(env, now);
  const to = env.NEWSLETTER_DRAFT_TO?.trim();
  const apiKey = env.IMPROVMX_API_KEY?.trim();
  let reason;
  let error;
  let status = null;
  let ok = false;
  if (!draft) reason = "no-stories";
  else if (!apiKey || typeof to !== "string" || !/^[^\s,;<>@]+@[^\s,;<>@]+$/.test(to)) {
    reason = "mail-unconfigured";
  } else {
    const domain = encodeURIComponent(env.MAIL_DOMAIN || "hanews.org");
    try {
      const response = await fetch(`https://api.improvmx.com/v4/domains/${domain}/emails/outbound`, {
        // Pages predates fetch_redirect_error. Never forward mail credentials on a redirect.
        method: "POST", redirect: "manual", signal: AbortSignal.timeout(20000),
        headers: { Authorization: "Basic " + btoa("api:" + apiKey), "Content-Type": "application/json" },
        body: JSON.stringify({ from: env.MAIL_FROM_LOCAL || "hello", to, subject: draft.subject, text: draft.text, html: draft.html }),
      });
      status = response.status;
      ok = response.ok;
      if (!ok) error = "HttpError";
      // Once accepted, a cleanup failure must not cause a second delivery.
      await response.body?.cancel().catch(() => {});
    } catch (err) {
      // Exception messages and custom names can contain recipient details.
      const categories = ["TypeError", "AbortError", "TimeoutError", "NetworkError", "InvalidCharacterError"];
      error = categories.includes(err?.name) ? err.name : "Error";
    }
    if (!ok) reason = "provider-failed";
  }
  const last = { time: now.toISOString(), date: state.date, mode, subject: draft?.subject || "", status, ok, reason, error };
  const writes = [kv.put("newsletter:last", JSON.stringify(last))];
  if (ok) {
    const links = new Set(draft.urls);
    const earlier = (history[state.date] || []).filter(item => !links.has(urlKey(item.url)));
    history[state.date] = [...draft.stories, ...earlier];
    writes.push(
      kv.put(state.sentKey, last.time, { expirationTtl: 3 * 86400 }),
      kv.put("newsletter:lastOk", JSON.stringify(last)),
      kv.put("newsletter:history", serializeHistory(history), { expirationTtl: (historyDays + 1) * 86400 }),
    );
  }
  await Promise.all(writes);
  return { sent: ok, reason, status };
}
