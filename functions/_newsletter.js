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

function selectStories(aggregate) {
  const groups = aggregate?.page?.groups || [];
  const low = new Set((aggregate?.feeds || []).filter(isLowPriority).map(feed => feed.name));
  const stories = topics.flatMap(({ id }) => {
    const group = groups.find(group => group.id === id);
    return (group?.items || []).filter(item =>
      item.title && !/zig[\s-]*bee|\bz[\s\p{Pd}]*wave/iu.test(item.title) &&
      !low.has(item.source) && !isLowPriority(item) && item.topic !== "shelf"
    ).map(item => ({
      ...item, id, url: storyUrl(item.url), image: safeImageUrl(item.image),
      timestamp: Date.parse(item.date) || 0,
    })).filter(item => item.url);
  }).sort((a, b) => b.timestamp - a.timestamp);

  const seen = new Set();
  const counts = new Map();
  function pick(pool, limit, perSource) {
    const picks = [];
    const sources = new Map();
    for (const item of pool) {
      const title = item.title.trim().toLowerCase();
      const link = item.url.split("#")[0];
      const total = counts.get(item.source) || 0;
      const here = sources.get(item.source) || 0;
      if (seen.has(title) || seen.has(link) || total >= 3 || here >= perSource) continue;
      seen.add(title);
      seen.add(link);
      counts.set(item.source, total + 1);
      sources.set(item.source, here + 1);
      picks.push(item);
      if (picks.length === limit) break;
    }
    return picks;
  }

  // Prefer illustrated leads from the most recent week of coverage.
  const cutoff = stories[0]?.timestamp - 7 * 86400000;
  const leads = stories.filter(item => item.image && item.timestamp >= cutoff);
  const top = pick([...leads, ...stories], 4, 1);
  if (top.length < 3) top.push(...pick(stories, 3 - top.length, 2));
  return [
    { name: "Top stories", items: top, featured: true },
    ...topics.map(({ id, name }) => ({ name, items: pick(stories.filter(s => s.id === id), 2, 2) })),
  ].filter(section => section.items.length);
}

export function buildDraft(aggregate, now = new Date()) {
  const sections = selectStories(aggregate);
  if (!sections.length) return null;
  const day = now.toLocaleDateString("en-US", {
    timeZone, weekday: "short", month: "short", day: "numeric",
  }).replace(/,/g, "");
  const date = formatDateline(now);
  const text = ["HA News", date];
  const rows = sections.map(({ name, items, featured }) => {
    text.push("", name);
    const stories = items.map(({ title, source, excerpt, url, image }) => {
      const summary = featured ? String(excerpt || "").slice(0, 240) : "";
      text.push("", [title, source, summary, url].filter(Boolean).join("\n"));
      return `<tr><td style="padding:12px 24px;line-height:1.5">
        ${featured && image ? `<img src="${esc(image)}" alt="" width="592" style="display:block;width:100%;max-width:592px;height:auto;margin-bottom:10px">` : ""}
        <a style="font:bold ${featured ? 22 : 17}px/1.3 Georgia,serif;color:#164a61" href="${esc(url)}">${esc(title)}</a>
        <div style="font-size:13px;color:#56646b">${esc(source)}</div>
        ${summary ? `<div style="margin-top:6px">${esc(summary)}</div>` : ""}
      </td></tr>`;
    }).join("");
    return `<tr><td style="padding:20px 24px 4px;border-top:2px solid #193440;font-size:19px"><strong>${esc(name)}</strong></td></tr>${stories}`;
  }).join("");
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
    <body style="margin:0;background:#f5f4ef"><table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;margin:auto;background:white;font:16px Arial,sans-serif;color:#193440">
    <tr><td style="padding:24px;background:#193440;color:white"><strong style="font: bold 34px Georgia,serif">HA News</strong><br>${esc(date)} · DRAFT</td></tr>
    ${rows}<tr><td style="padding:24px;background:#e8eef0;font-size:14px">${footer}</td></tr></table></body></html>`;
  return { subject: "HA News draft for " + day, html, text: [...text, "", footer].join("\n") };
}

export async function previewDraft(env) {
  const draft = buildDraft(await readFeedsKv(env));
  return new Response(draft?.html || "No stories available.", {
    status: draft ? 200 : 503,
    headers: {
      "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer", "Content-Security-Policy": "default-src 'none'; img-src https:; style-src 'unsafe-inline'",
    },
  });
}

export function localClock(now) {
  const date = now.toLocaleDateString("sv-SE", { timeZone });
  const hour = Number(now.toLocaleTimeString("en-GB", { timeZone, hour: "2-digit", hourCycle: "h23" }));
  return { date, hour };
}

export async function newsletterState(kv, now) {
  const { date, hour } = localClock(now);
  const sentKey = "newsletter:sent:" + date;
  const [settings, last, marker] = await Promise.all([
    kv.get("newsletter:settings", "json"), kv.get("newsletter:last", "json"), kv.get(sentKey),
  ]);
  return {
    date, hour, sentKey, last, sentToday: !!marker || (last?.ok && last.date === date),
    enabled: settings ? settings.enabled === true : true,
    sendHourLocal: settings?.sendHourLocal ?? 7,
  };
}

export async function sendDraft(env, mode, now = new Date()) {
  const kv = env.SUBSCRIBERS;
  const state = await newsletterState(kv, now);
  if (mode === "scheduled") {
    if (!state.enabled) return { sent: false, reason: "disabled" };
    if (state.hour !== state.sendHourLocal) return { sent: false, reason: "wrong-hour" };
    if (state.sentToday) return { sent: false, reason: "already-sent" };
  } else if (mode !== "manual") {
    return { sent: false, reason: "invalid-mode" };
  }

  const draft = buildDraft(await readFeedsKv(env), now);
  const to = env.NEWSLETTER_DRAFT_TO;
  let reason;
  let status = null;
  let ok = false;
  if (!draft) reason = "no-stories";
  else if (!env.IMPROVMX_API_KEY || typeof to !== "string" || !/^[^\s,;<>@]+@[^\s,;<>@]+$/.test(to)) {
    reason = "mail-unconfigured";
  } else {
    const domain = encodeURIComponent(env.MAIL_DOMAIN || "hanews.org");
    try {
      const response = await fetch(`https://api.improvmx.com/v4/domains/${domain}/emails/outbound`, {
        method: "POST", redirect: "error",
        headers: { Authorization: "Basic " + btoa("api:" + env.IMPROVMX_API_KEY), "Content-Type": "application/json" },
        body: JSON.stringify({ from: env.MAIL_FROM_LOCAL || "hello", to, ...draft }),
      });
      status = response.status;
      ok = response.ok;
    } catch {
      // Never persist provider messages or exceptions containing recipient details.
    }
    if (!ok) reason = "provider-failed";
  }
  const last = { time: now.toISOString(), date: state.date, mode, subject: draft?.subject || "", status, ok, reason };
  const writes = [kv.put("newsletter:last", JSON.stringify(last))];
  if (ok) writes.push(kv.put(state.sentKey, last.time, { expirationTtl: 3 * 86400 }));
  await Promise.all(writes);
  return { sent: ok, reason, status };
}
