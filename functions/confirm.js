import { subscriberLayout } from "./_subscriber-layout.js";

const TOKEN_RE = /^[a-f0-9]{64}$/i;

function randomHex(bytes) {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  let hex = "";
  for (let i = 0; i < buf.length; i++) {
    hex += buf[i].toString(16).padStart(2, "0");
  }
  return hex;
}

function htmlHeaders() {
  return {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow",
  };
}

function page(status, title, heading, message) {
  return new Response(subscriberLayout(title, "Subscribe", heading, message), {
    status: status,
    headers: htmlHeaders(),
  });
}

function invalidPage() {
  return page(
    400,
    "Confirm — HA News",
    "Link missing or invalid",
    "This confirmation link is missing or invalid."
  );
}

function expiredPage() {
  return page(
    410,
    "Confirm — HA News",
    "Link expired or used",
    "This link is expired or already used. Subscribe again from the homepage."
  );
}

function parseRecord(raw) {
  if (!raw) return null;
  try {
    const rec = JSON.parse(raw);
    return rec && typeof rec === "object" ? rec : null;
  } catch {
    return null;
  }
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const token = String(url.searchParams.get("token") || "").trim();
  if (!token || !TOKEN_RE.test(token)) {
    return invalidPage();
  }

  const kv = env && env.SUBSCRIBERS;
  if (!kv || typeof kv.get !== "function") {
    return expiredPage();
  }

  const emailKey = await kv.get("token:" + token);
  if (!emailKey) {
    return expiredPage();
  }

  const rec = parseRecord(await kv.get(emailKey));
  if (!rec) {
    return expiredPage();
  }

  if (rec.confirmed === true) {
    await kv.delete("token:" + token);
    return page(
      200,
      "Confirmed — HA News",
      "You're already confirmed.",
      "You're already confirmed."
    );
  }

  const exp = rec.tokenExp ? Date.parse(rec.tokenExp) : NaN;
  if (!Number.isFinite(exp) || Date.now() > exp) {
    await kv.delete("token:" + token);
    return expiredPage();
  }

  const now = new Date().toISOString();
  const confirmed = {
    name: rec.name,
    email: rec.email,
    phone: rec.phone,
    ts: rec.ts,
    confirmed: true,
    confirmedAt: now,
    // Carry the per-subscriber unsubscribe token forward; older records
    // confirmed before this field existed get one minted here.
    unsubToken: rec.unsubToken || randomHex(32),
  };
  await kv.put(emailKey, JSON.stringify(confirmed));
  await kv.delete("token:" + token);
  return page(
    200,
    "Confirmed — HA News",
    "You're confirmed.",
    "You're confirmed. We'll send the weekday brief when the list goes out. We will not call."
  );
}
