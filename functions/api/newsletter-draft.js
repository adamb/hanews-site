import { timingSafeEqual } from "../admin/_lib.js";
import { previewDraft, sendDraft } from "../_newsletter.js";

export async function onRequest({ request, env }) {
  const bearer = /^Bearer (.+)$/i.exec(request.headers.get("Authorization") || "");
  const key = request.headers.get("x-newsletter-key") || bearer?.[1];
  if (!env.NEWSLETTER_KEY || !key || !(await timingSafeEqual(key, env.NEWSLETTER_KEY))) {
    return new Response("Forbidden", { status: 403 });
  }
  if (request.method === "GET" && new URL(request.url).searchParams.get("preview") === "1") {
    return previewDraft(env);
  }
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const body = await request.json().catch(() => null);
  if (!["manual", "scheduled"].includes(body?.mode)) {
    return Response.json({ sent: false, reason: "invalid-mode" }, { status: 400 });
  }
  const result = await sendDraft(env, body.mode);
  const failed = ["no-stories", "mail-unconfigured", "provider-failed"].includes(result.reason);
  return Response.json(result, { status: failed ? 502 : 200 });
}
