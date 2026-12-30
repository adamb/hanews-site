import { timingSafeEqual } from "../admin/_lib.js";
import { previewDraft, sendDraft } from "../_newsletter.js";

function json(body, status) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function onRequest(context) {
  try {
    return await handleRequest(context);
  } catch {
    // A KV write may have failed after the provider accepted the message.
    return json({ sent: null, reason: "unexpected-error" }, 500);
  }
}

async function handleRequest({ request, env }) {
  const bearer = /^Bearer (.+)$/i.exec(request.headers.get("Authorization") || "");
  const key = request.headers.get("x-newsletter-key") || bearer?.[1];
  const expected = env.NEWSLETTER_KEY?.trim();
  if (!expected || !key || !(await timingSafeEqual(key, expected))) {
    return new Response("Forbidden", { status: 403 });
  }
  if (!env.SUBSCRIBERS) return json({ sent: false, reason: "kv-unavailable" }, 503);
  const params = new URL(request.url).searchParams;
  if (request.method === "GET" && params.get("preview") === "1") {
    return previewDraft(env, new Date(), params.get("edition"));
  }
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const body = await request.json().catch(() => null);
  if (!["manual", "scheduled"].includes(body?.mode)) {
    return json({ sent: false, reason: "invalid-mode" }, 400);
  }
  const result = await sendDraft(env, body.mode);
  // The production proxy can replace a 502 body with its own error page.
  if (result.reason === "provider-failed") return json(result, 424);
  if (["no-stories", "mail-unconfigured"].includes(result.reason)) return json(result, 503);
  return json(result, 200);
}
