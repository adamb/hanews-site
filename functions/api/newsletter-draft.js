import { timingSafeEqual } from "../admin/_lib.js";
import { previewDraft, sendDraft } from "../_newsletter.js";

function json(body, status) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function onRequest({ request, env }) {
  const bearer = /^Bearer (.+)$/i.exec(request.headers.get("Authorization") || "");
  const key = request.headers.get("x-newsletter-key") || bearer?.[1];
  const expected = env.NEWSLETTER_KEY?.trim();
  if (!expected || !key || !(await timingSafeEqual(key, expected))) {
    return new Response("Forbidden", { status: 403 });
  }
  if (!env.SUBSCRIBERS) return json({ sent: false, reason: "kv-unavailable" }, 503);
  if (request.method === "GET" && new URL(request.url).searchParams.get("preview") === "1") {
    return previewDraft(env);
  }
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const body = await request.json().catch(() => null);
  if (!["manual", "scheduled"].includes(body?.mode)) {
    return json({ sent: false, reason: "invalid-mode" }, 400);
  }
  const result = await sendDraft(env, body.mode);
  const failed = ["no-stories", "mail-unconfigured", "provider-failed"].includes(result.reason);
  return json(result, failed ? 502 : 200);
}
