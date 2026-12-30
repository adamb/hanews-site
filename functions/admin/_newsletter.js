import { esc, formatAst, readFeedsKv } from "../_feeds.js";
import { newsletterState, previewDraft, sendDraft } from "../_newsletter.js";

const messages = new Map([
  ["saved", "Schedule saved."],
  ["invalid", "Select a valid hour from 0 through 23."],
  ["sent", "Draft accepted for delivery to Adam."],
  ["failed", "Draft delivery failed. Check the feed and mail configuration."],
  ["error", "Could not confirm the result. Check the latest status before retrying."],
]);

function redirect(result) {
  return new Response(null, {
    status: 303,
    headers: { Location: "/admin?newsletter=" + result + "#newsletter", "Cache-Control": "no-store" },
  });
}

export async function handleNewsletter({ request, env }, path) {
  if (path === "/admin/newsletter/preview" && request.method === "GET") {
    return previewDraft(env, new Date(), new URL(request.url).searchParams.get("edition"));
  }
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
  if (request.headers.get("Origin") !== new URL(request.url).origin) {
    return new Response("Forbidden", { status: 403 });
  }
  try {
    if (path === "/admin/newsletter/send") {
      const result = await sendDraft(env, "manual");
      return redirect(result.sent ? "sent" : "failed");
    }
    if (path === "/admin/newsletter/settings") {
      const form = await request.formData().catch(() => null);
      const hour = form?.get("sendHourLocal");
      if (!/^(?:[0-9]|1[0-9]|2[0-3])$/.test(hour) || form.getAll("sendHourLocal").length !== 1 ||
          form.getAll("enabled").length > 1 || (form.has("enabled") && form.get("enabled") !== "on")) {
        return redirect("invalid");
      }
      await env.SUBSCRIBERS.put("newsletter:settings", JSON.stringify({
        enabled: form.has("enabled"), sendHourLocal: Number(hour),
      }));
      return redirect("saved");
    }
    return new Response("Not found", { status: 404 });
  } catch {
    return redirect("error");
  }
}

function nextSend(state, now) {
  if (!state.enabled) return "Disabled";
  const next = new Date(now);
  const difference = state.sendHourLocal - state.hour;
  const hoursLeft = state.sentToday || state.hour === 23 ? difference + 24 : Math.max(1, difference);
  next.setUTCHours(next.getUTCHours() + hoursLeft, 0, 0, 0);
  return formatAst(next);
}

export async function newsletterSection(env, notice, now = new Date()) {
  const [state, aggregate] = await Promise.all([
    newsletterState(env.SUBSCRIBERS, now), readFeedsKv(env),
  ]);
  const { last, lastOk, enabled, sendHourLocal } = state;
  const feeds = Array.isArray(aggregate?.feeds) ? aggregate.feeds.filter(Boolean) : [];
  const failed = feeds.filter(feed => !feed.ok);
  const hours = Array.from({ length: 24 }, (_, hour) =>
    `<option value="${hour}"${hour === sendHourLocal ? " selected" : ""}>${String(hour).padStart(2, "0")}:00</option>`
  ).join("");
  const message = messages.get(notice);
  return `<section class="admin-section" id="newsletter" aria-labelledby="newsletter-h">
    <h2 id="newsletter-h">Newsletter draft</h2>
    ${message ? `<p role="status"><strong>${esc(message)}</strong></p>` : ""}
    <p>Monday–Saturday: new stories. Sunday: weekly roundup.</p>
    <p>Only Adam receives drafts. All times are in Puerto Rico.</p>
    <p>Next scheduled send — ${esc(nextSend(state, now))}<br>
    Last sent — ${lastOk ? esc(formatAst(lastOk.time)) : "None recorded"}<br>
    Last attempt — ${last ? `${esc(formatAst(last.time))} · ${esc(last.mode)} · ${last.ok ? "Sent" : "Failed"} ${esc(last.status || last.reason)}` : "None recorded"}</p>
    <form class="admin-form" method="post" action="/admin/newsletter/settings">
      <label><input type="checkbox" name="enabled"${enabled ? " checked" : ""}> Send daily</label>
      <label>Puerto Rico time <select name="sendHourLocal">${hours}</select></label>
      <button type="submit">Save schedule</button>
    </form>
    <p><a href="/admin/newsletter/preview">Preview today's draft</a> ·
      <a href="/admin/newsletter/preview?edition=weekly">Preview weekly roundup</a></p>
    <p>Sending now counts as today's draft. The scheduled send is skipped for the rest of today. You can still send another copy manually.</p>
    <form class="admin-form" method="post" action="/admin/newsletter/send">
      <button type="submit">Send draft to me now</button>
    </form>
    <h3>Feed refresh</h3>
    <p>${aggregate?.refreshedAt ? esc(formatAst(aggregate.refreshedAt)) : "No refresh recorded"} · ${feeds.length - failed.length} OK · ${failed.length} failed</p>
    ${failed.length ? `<details><summary>Failing sources</summary><ul>${failed.map(feed =>
      `<li>${esc(feed.name)} — ${esc(feed.error || "Unknown error")}</li>`).join("")}</ul></details>` : ""}
  </section>`;
}
