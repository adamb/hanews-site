// Hourly refresh for hanews.org/feeds.
// Fetches the catalog, writes feeds:aggregate into SUBSCRIBERS, and never
// serves the public page. POST /refresh is the manual trigger.

import catalog from "../../../data/feeds.json";
import { classifyItem } from "../../../functions/feed-topics.js";
import {
  FEEDS_HTML_KEY,
  activeFeeds,
  aggregateFreshForMs,
  capAggregate,
  mergeResults,
  prepareAggregate,
  readFeedsKv,
  refreshFeeds,
  renderFeedsPage,
} from "../../../functions/_feeds.js";
import { attachImages } from "./images.js";

const FEEDS_KEY = "feeds:aggregate";

export async function runRefresh(env) {
  const started = Date.now();
  const previous = await readFeedsKv(env);
  const fresh = await refreshFeeds(activeFeeds(catalog), { timeoutMs: 8000, concurrency: 8 });
  const merged = mergeResults(previous, fresh);
  for (const feed of merged) {
    for (const item of feed.items || []) {
      item.topic = classifyItem(item, feed);
    }
  }
  try {
    await attachImages(env, merged);
  } catch (err) {
    console.log("feeds image lookup failed");
  }
  const aggregate = prepareAggregate(
    capAggregate({
      refreshedAt: new Date().toISOString(),
      stale: false,
      freshForMs: aggregateFreshForMs(merged),
      feeds: merged,
    })
  );
  if (!env || !env.SUBSCRIBERS || typeof env.SUBSCRIBERS.put !== "function") {
    throw new Error("SUBSCRIBERS KV is not bound");
  }
  await env.SUBSCRIBERS.put(FEEDS_KEY, JSON.stringify(aggregate));
  await env.SUBSCRIBERS.put(FEEDS_HTML_KEY, renderFeedsPage(catalog, aggregate));
  const failed = merged.filter((feed) => !feed.ok);
  return {
    ok: merged.length - failed.length,
    failed: failed.length,
    total: merged.length,
    ms: Date.now() - started,
    refreshedAt: aggregate.refreshedAt,
    failures: failed.map((feed) => ({
      name: feed.name,
      error: feed.error || "error",
    })),
  };
}

function keyMatches(provided, expected) {
  if (typeof provided !== "string" || typeof expected !== "string" || expected.length === 0) {
    return false;
  }
  if (provided.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < provided.length; i++) {
    diff |= provided.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}

export default {
  async scheduled(_controller, env, _ctx) {
    try {
      const summary = await runRefresh(env);
      console.log(
        "feeds refresh ok=" + summary.ok + " fail=" + summary.failed + " ms=" + summary.ms
      );
    } finally {
      // Preserve cron failure reporting even when the newsletter check succeeds.
      const key = env.NEWSLETTER_KEY?.trim();
      if (key) {
        try {
          const response = await fetch("https://hanews.org/api/newsletter-draft", {
            method: "POST",
            redirect: "manual",
            signal: AbortSignal.timeout(25000),
            headers: { "x-newsletter-key": key, "Content-Type": "application/json" },
            body: JSON.stringify({ mode: "scheduled" }),
          });
          let result;
          try {
            const body = await response.text();
            result = JSON.parse(body);
          } catch {
            // A proxy error may return HTML or interrupt the response body.
          }
          const reasons = ["disabled", "wrong-hour", "already-sent", "invalid-mode",
            "no-stories", "mail-unconfigured", "provider-failed", "kv-unavailable", "unexpected-error"];
          const reason = reasons.includes(result?.reason) ? " reason=" + result.reason : "";
          const sent = typeof result?.sent === "boolean" ? result.sent : "unknown";
          console.log("newsletter status=" + response.status + " sent=" + sent + reason);
        } catch {
          console.log("newsletter check failed");
        }
      }
    }
  },

  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method !== "POST" || url.pathname !== "/refresh") {
      return new Response("Not found", { status: 404 });
    }
    const provided = request.headers.get("x-refresh-key") || "";
    if (!keyMatches(provided, env && env.REFRESH_KEY)) {
      return new Response("Not found", { status: 404 });
    }
    try {
      const summary = await runRefresh(env);
      return Response.json(summary);
    } catch (err) {
      console.log("feeds refresh failed");
      return Response.json({ ok: 0, failed: 0, error: "refresh failed" }, { status: 500 });
    }
  },
};
