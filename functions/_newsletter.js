import { featured } from "../data/guides.mjs";
import { industry, practical } from "./_editorial.js";
import { esc, formatDateline, isLowPriority, readFeedsKv, safeImageUrl } from "./_feeds.js";
import { TOPIC_GROUPS } from "./feed-topics.js";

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

const excludedRadio = /zig[\s-]*bee|\bz[\s\p{Pd}]*wave|\b(?:z2m|zha)\b/iu;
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
      /(?:^|[./_-])(?:logos?|banner|social-card|daily-og|og-image)(?:[./_-]|$)/i.test(pathname) ||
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

function selectStories(aggregate, now, previous) {
  const groups = Array.isArray(aggregate?.page?.groups) ? aggregate.page.groups : [];
  const feeds = Array.isArray(aggregate?.feeds) ? aggregate.feeds : [];
  const low = new Set(feeds.filter(isLowPriority).map(feed => feed.name));
  const cutoff = now.getTime() - 7 * 86400000;
  const stories = [];
  for (const { id } of topics) {
    const group = groups.find(group => group?.id === id);
    if (!Array.isArray(group?.items)) continue;
    for (const item of group.items) {
      const title = typeof item?.title === "string" ? item.title.trim() : "";
      if (!title || excludedRadio.test(title) || /#shorts\b/i.test(title) ||
          securityNews.test(title) || announcements.test(title) || industry.test(title) ||
          low.has(item.source) || isLowPriority(item) || item.topic === "shelf") continue;
      const url = storyUrl(item.url);
      const timestamp = Date.parse(item.date) || 0;
      if (!url || /\/shorts\//i.test(new URL(url).pathname) || timestamp > now.getTime() + 3600000) continue;

      const image = leadImage(item.image);
      // A useful title can outweigh two days of age. Art is a smaller bonus.
      const bonus = timestamp >= cutoff ? (practical.test(title) ? 48 : 0) + (image ? 12 : 0) : 0;
      stories.push({
        ...item, id, title, url, image, score: timestamp + bonus * 3600000,
        forum: /forum/i.test(item.source), repeated: previous.has(url.split("#")[0]),
      });
    }
  }
  stories.sort((a, b) => a.repeated - b.repeated || a.forum - b.forum || b.score - a.score);
  const seen = new Set();
  const counts = new Map();
  function pick(pool, limit, perSource, perTopic = Infinity, picks = []) {
    for (const item of pool) {
      const title = item.title.trim().toLowerCase();
      const link = item.url.split("#")[0];
      const total = counts.get(item.source) || 0;
      const here = picks.filter(pick => pick.source === item.source).length;
      if (seen.has(title) || seen.has(link) || total >= 3 || here >= perSource) continue;
      const topicCount = picks.filter(pick => pick.id === item.id).length;
      if (topicCount >= perTopic) continue;
      seen.add(title);
      seen.add(link);
      counts.set(item.source, total + 1);
      picks.push(item);
      if (picks.length === limit) break;
    }
    return picks;
  }

  const top = [];
  for (const repeat of [false, true]) {
    for (const forum of [false, true]) {
      const pool = stories.filter(item => item.repeated === repeat && item.forum === forum);
      // Relax diversity only when there are too few distinct topics or sources.
      for (const [sourceLimit, topicLimit] of [[1, 2], [1, Infinity], [2, Infinity]]) {
        if (top.length === 4) break;
        pick(pool, 4, sourceLimit, topicLimit, top);
      }
    }
  }
  return [
    { name: "Top stories", items: top, featured: true },
    ...topics.map(({ id, name }) => ({ name, items: pick(stories.filter(s => s.id === id), 2, 2) })),
  ].filter(section => section.items.length);
}

export function buildDraft(aggregate, now = new Date(), previous = new Set()) {
  const sections = selectStories(aggregate, now, previous);
  if (!sections.length) return null;
  const urls = sections.flatMap(section => section.items.map(item => item.url.split("#")[0]));
  if (guides.length) sections.push({ name: "From our guides", items: dailyGuides(localClock(now).date) });
  const day = now.toLocaleDateString("en-US", {
    timeZone, weekday: "short", month: "short", day: "numeric",
  }).replace(/,/g, "");
  const date = formatDateline(now);
  const text = ["HA News", date];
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
    ${rows}<tr><td style="${font};padding:24px;background:#e8eef0;font-size:14px">${footer}</td></tr></table>
    <!--[if mso]></td></tr></table><![endif]-->
    </td></tr></table></body></html>`;
  return { urls, subject: "HA News draft for " + day, html, text: [...text, "", footer].join("\n") };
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

async function prepareDraft(env, now) {
  const [aggregate, stored] = await Promise.all([
    readFeedsKv(env), readRecord(env.SUBSCRIBERS, "newsletter:history"),
  ]);
  const { date } = localClock(now);
  const history = {};
  const previous = new Set();
  for (let days = 0; days <= 3; days++) {
    const day = new Date(Date.parse(date) - days * 86400000).toISOString().slice(0, 10);
    if (!Array.isArray(stored?.[day])) continue;
    history[day] = stored[day];
    if (days > 0) for (const url of history[day]) previous.add(url);
  }
  return { draft: buildDraft(aggregate, now, previous), history };
}

export async function previewDraft(env) {
  const { draft } = env.SUBSCRIBERS ? await prepareDraft(env, new Date()) : {};
  const message = env.SUBSCRIBERS ? "No stories available." : "Draft unavailable. Feed storage is not connected.";
  return new Response(draft?.html || message, {
    status: draft ? 200 : 503,
    headers: {
      "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow", "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer", "Content-Security-Policy": "default-src 'none'; img-src https:; style-src 'unsafe-inline'",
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
    history[state.date] = [...new Set([...(history[state.date] || []), ...draft.urls])];
    writes.push(
      kv.put(state.sentKey, last.time, { expirationTtl: 3 * 86400 }),
      kv.put("newsletter:lastOk", JSON.stringify(last)),
      kv.put("newsletter:history", JSON.stringify(history), { expirationTtl: 4 * 86400 }),
    );
  }
  await Promise.all(writes);
  return { sent: ok, reason, status };
}
