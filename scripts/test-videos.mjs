import test from "node:test";
import assert from "node:assert/strict";
import { capAggregate, filterStoryImages, renderFeedsJson, SHORT_CACHE, videoIndex, isVideo, parseFeed, prepareAggregate, renderFeedsPage } from "../functions/_feeds.js";
import { home, renderHome } from "../functions/_home.js";
import { buildDraft, previewDraft } from "../functions/_newsletter.js";
import { onRequest } from "../functions/videos.js";

const news = { title: "Audio episode", url: "https://example.org/audio", topic: "diy", date: "2026-12-30" };
const older = { ...news, title: "Camera setup", url: "https://youtu.be/abcdefghijk",
  image: "https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg" };
const latest = { ...news, title: "Router testing", url: "https://example.org/play", date: "2026-12-31" };
const feeds = [
  { name: "HomeTech.fm Podcast", medium: "podcast", items: [news, older] },
  { name: "Channel", medium: "youtube", items: [latest] },
];
const legacy = { feeds, page: {
  groups: [{ id: "diy", name: "DIY", items: [news, older, { ...latest, source: "Channel" }] }],
  shelf: [older],
} };
const prepared = prepareAggregate({ feeds });

test("classify video hosts, channel feeds and explicit enclosures without counting embeds or audio", () => {
  for (const path of ["www.youtube.com/watch?v=abc", "m.youtube.com/shorts/abc", "youtu.be/abc",
    "www.youtube-nocookie.com/embed/abc", "player.vimeo.com/video/12"]) {
    assert.ok(isVideo({ url: "https://" + path }, feeds[0]));
  }
  assert.ok(isVideo(news, feeds[1]));
  assert.ok(isVideo({ ...news, feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=a" }));
  assert.ok(!isVideo({ url: "https://notyoutube.com/article" }, feeds[0]));
  const { items } = parseFeed(`<rss><channel>
    <item><title>Audio</title><link>https://example.org/story</link>
      <description><![CDATA[<iframe src="https://youtube.com/embed/a"></iframe>]]></description>
      <enclosure type="audio/mpeg" url="https://example.org/a.mp3"/></item>
    <item><title>Recording</title><link>https://example.org/clip</link>
      <enclosure type="video/mp4" url="https://example.org/a.mp4"/></item>
    </channel></rss>`, "https://example.org/rss");
  assert.deepEqual(items.map(item => isVideo(item)), [false, true]);
  assert.deepEqual(prepared.feeds.flatMap(feed => feed.items.map(item => item.video)), [false, true, true]);
  assert.deepEqual(prepared.page.videos.map(item => item.title), [latest.title, older.title]);
  assert.deepEqual(prepared.page.groups.flatMap(group => group.items.map(item => item.title)), [news.title]);
});

test("prepared video list is capped, deduplicated and included in the UTF-8 byte budget", () => {
  const items = Array.from({ length: 65 }, (_, i) => ({ ...older, title: "Vid " + i, url: older.url + i }));
  const snapshot = prepareAggregate({ feeds: items.map((item, i) => ({
    ...feeds[1], name: "Channel " + i, items: [item, item],
  })) });
  assert.equal(new Set(snapshot.page.videos.map(item => item.url)).size, 60);
  assert.equal(snapshot.page.videos.length, 60);
  snapshot.feeds[0].items[0].excerpt = "☀".repeat(300);
  const budget = Buffer.byteLength(JSON.stringify(snapshot)) - 100;
  assert.ok(Buffer.byteLength(JSON.stringify(capAggregate(snapshot, budget))) <= budget);
});

for (const [kind, snapshot] of Object.entries({ raw: { feeds }, legacy, prepared })) {
  test(kind + " home and topic cards keep videos on the last pill only", () => {
    for (const filter of ["", "diy"]) {
      const html = renderHome(snapshot, filter);
      assert.match(html, /Audio episode/);
      assert.doesNotMatch(html, /Camera setup|Router testing/);
      assert.match(html, /href="\?topic=videos"[^>]*>Videos<\/a><\/nav>/);
    }
    const html = renderHome(snapshot, "videos");
    assert.match(html, /data-filter="videos" aria-current="true">Videos/);
    assert.match(html, /Router testing[\s\S]*i\.ytimg\.com[\s\S]*Camera setup/);
    assert.equal(html.split("Camera setup").length, 2);
    assert.doesNotMatch(html, /Audio episode/);
  });

  test(kind + " feeds puts video cards after topics and before shelves", () => {
    const html = renderFeedsPage({}, snapshot);
    const [before, after] = html.split('id="videos"');
    if (kind === "raw") assert.doesNotMatch(before, /class="topic-tabs"/);
    else assert.match(before, /href="#videos">Videos<\/a><\/nav>/);
    assert.match(before, /Audio episode/);
    assert.doesNotMatch(before, /Camera setup|Router testing/);
    if (kind !== "raw") assert.match(before, /1 story/);
    assert.match(after, /2 videos[\s\S]*Router testing[\s\S]*i\.ytimg\.com[\s\S]*Camera setup/);
    assert.equal(after.split("Camera setup").length, 2);
  });
}

test("videos alias redirects to the active topic", () => {
  const response = onRequest({ request: new Request("https://hanews.org/videos") });
  assert.equal(response.headers.get("Location"), "https://hanews.org/?topic=videos");
});

for (const day of ["2027-01-01", "2027-01-03"]) {
  test(day + " draft ends with three distinct channels and respects URL and title history", async () => {
    const now = new Date(day + "T12:00:00Z");
    const clips = ["#Shorts", "Zigbee", "Security advisory", "Launches", "Duplicate", "Seen",
      "One", "Same channel", "Two", "Three", "Four"].map((title, i) => ({
      ...older, url: "https://youtube.com/watch?v=" + i, title: "Clip " + title,
      source: "Channel " + (i === 7 ? 6 : i),
    }));
    const snapshot = { feeds: [], page: { groups: [{ id: "diy", items: [news, ...clips] }] } };
    const old = { ...clips[4], topic: "diy", title: "Prior video" };
    const history = { "2026-12-24": [old, { ...clips[5], url: older.url, topic: "videos" }] };
    const draft = buildDraft(snapshot, now, new Set([old.url, "clip seen"]), history);
    assert.deepEqual(draft.stories.map(s => s.title), [news.title, "Clip One", "Clip Two", "Clip Three"]);
    assert.deepEqual(draft.urls.slice(-3), [6, 8, 9].map(i => clips[i].url));
    assert.ok(draft.stories.slice(-3).every(s => s.topic === "videos"));
    assert.match(draft.text, /Audio episode[\s\S]*From our guides[\s\S]*\nVideos\n[\s\S]*Clip One/);
    const env = { SUBSCRIBERS: { get: key => key === "feeds:aggregate" ? snapshot : history } };
    const html = await (await previewDraft(env, now)).text();
    assert.equal(html, draft.html);
    assert.match(html, /From our guides[\s\S]*<strong>Videos<\/strong>[\s\S]*Clip One/);
    const stale = { ...older, date: "2026-12-01" };
    if (day === "2027-01-03") assert.equal(buildDraft({ page: { groups: [], videos: [stale] } }, now).stories.length, 0);
  });
}

const friday = new Date("2027-01-01T12:00:00Z");
const sunday = new Date("2027-01-03T12:00:00Z");
const storage = (snapshot, history = {}) => ({
  SUBSCRIBERS: { get: key => key === "feeds:aggregate" ? snapshot : history },
});

test("raw feeds cannot make a weekday draft available during a page outage", async () => {
  assert.equal((await previewDraft(storage({ feeds }), friday)).status, 503);
  assert.equal((await previewDraft(storage({ feeds }), sunday)).status, 200);
});

test("malformed videos, missing links and forum cards are ignored", () => {
  const snapshot = { feeds: [null, 2, ...feeds], page: { videos: [
    null, "junk", {}, { ...older, source: "Example Forum" }, latest,
  ] } };
  const index = videoIndex(snapshot);
  assert.deepEqual(index.videos, [latest]);
  assert.equal(index.matches({ title: "Missing link" }), false);
  assert.doesNotMatch(renderFeedsPage({}, snapshot), /Camera setup/);
  assert.match(renderFeedsPage({}, snapshot), /1 video</);
  assert.doesNotMatch(renderFeedsPage({}, { ...prepared, updating: true }), /href="#videos"|id="videos"/);
});

test("the rendered home view determines navigation and cache lifetime", async () => {
  const request = new Request("https://hanews.org/?topic=videos");
  assert.doesNotMatch(renderHome({ feeds: [] }), /data-filter=/);
  const onlyNews = { feeds: [{ ...feeds[0], items: [news] }] };
  const empty = await home({ request, env: storage(onlyNews) });
  const html = await empty.text();
  assert.match(html, /data-filter="diy"/);
  assert.match(html, /No videos are available/);
  assert.doesNotMatch(html, /data-filter="videos"|Audio episode/);
  assert.equal(empty.headers.get("Cache-Control"), SHORT_CACHE);
  const full = await home({ request, env: storage({ feeds: [feeds[1]] }) });
  assert.notEqual(full.headers.get("Cache-Control"), SHORT_CACHE);
  assert.match(await full.text(), /Router testing/);
});

test("video eligibility, channel limits and order agree across raw, prepared and stored lists", () => {
  const clips = ["A", "B", "C", "D", "Zigbee", "Z‑Wave"].map((title, i) => ({
    ...older, title, url: older.url + i, date: "2026-12-" + (20 + i),
  }));
  const raw = [
    { name: "Main", items: clips },
    { name: "Low", priority: "low", items: [older] },
    { name: "Dropped", status: "deprioritize", items: [{ ...older, title: "Other", url: older.url + "x" }] },
    feeds[1],
  ];
  const stored = raw.flatMap(feed => feed.items.map(item => ({ ...item, source: feed.name })));
  for (const snapshot of [{ feeds: raw }, prepareAggregate({ feeds: raw }), { feeds: raw, page: { videos: stored } }]) {
    assert.deepEqual(videoIndex(snapshot).videos.map(item => item.title), [latest.title, "D", "C", "B"]);
  }
});

test("JSON separates video links from normal categories and low-priority release notes", () => {
  const raw = [...feeds, { name: "Low", priority: "low", items: [older, news] }];
  const json = renderFeedsJson({}, { feeds: raw.map(feed => ({ ...feed, category: "Test" })) });
  assert.deepEqual(json.videos.map(item => item.title), [latest.title, older.title]);
  for (const list of [json.categories[0].items, json.categories[0].release_notes]) {
    assert.deepEqual(list.map(item => item.title), [news.title]);
  }
});

test("image cleanup covers prepared videos and shared artwork across news and videos", () => {
  const page = { groups: [{ id: "diy", items: [{ ...news, image: older.image }] }],
    videos: [older, { ...latest, image: "javascript:bad" }] };
  const cleaned = filterStoryImages({ page }).page;
  assert.deepEqual(cleaned.videos.map(item => item.image), ["", ""]);
  assert.equal(cleaned.groups[0].items[0].image, "");
});

test("partial page lists trim safely and showcase items are last to go", () => {
  const showcase = { priority: "low", feed_url: "https://community.home-assistant.io/c/community-guides/51.rss",
    items: [{ ...news, date: "2025-01-01" }] };
  const snapshot = { feeds: [showcase, { priority: "low", items: [older] }], page: { videos: [latest] } };
  const expected = { feeds: [showcase, { priority: "low", items: [] }], page: { videos: [] } };
  const budget = Buffer.byteLength(JSON.stringify(expected));
  assert.deepEqual(capAggregate(snapshot, budget), expected);
  assert.equal(showcase.items.length, 1);
  capAggregate(snapshot, budget - 1);
  assert.equal(showcase.items.length, 0);
});

test("drafts rank beyond the public list, count only news for the quiet banner and revisit daily picks on Sunday", async () => {
  const pick = { ...older, title: "How to repair a router", date: "2026-12-30T15:00:00Z" };
  const fresh = { ...latest, date: "2026-12-31T15:00:00Z", source: "Channel" };
  const snapshot = { feeds: [{ ...feeds[1], items: [fresh, pick] }],
    page: { groups: [{ id: "diy", items: [news, { ...news, title: "Second", url: news.url + "2" }] }], videos: [fresh] } };
  const draft = buildDraft(snapshot, friday);
  assert.match(draft.text, /quiet day/);
  assert.equal(draft.stories.at(-1).url, pick.url);
  const history = { "2027-01-01": [draft.stories.at(-1)] };
  const next = await previewDraft(storage(snapshot, history), new Date("2027-01-02T12:00:00Z"));
  assert.doesNotMatch(await next.text(), /How to repair a router/);
  for (const day of ["2027-01-01", "2027-01-03"]) {
    const archive = { [day]: history["2027-01-01"] };
    const response = await previewDraft(storage({ page: { groups: [] } }, archive), sunday);
    assert.match(await response.text(), /<strong>Videos<\/strong>[\s\S]*How to repair a router/);
  }
});

test("URL-only history recovers a raw channel item beyond the public list as a video", async () => {
  const snapshot = { feeds: [feeds[1]], page: { groups: [], videos: [] } };
  const response = await previewDraft(storage(snapshot, { "2026-12-31": [latest.url] }), sunday);
  assert.match(await response.text(), /<strong>Videos<\/strong>[\s\S]*Router testing/);
});


test("a repeated Sunday preview keeps the weekly pick and rejects stale or excluded archive entries", async () => {
  const current = { ...older, source: "Camera channel", topic: "videos" };
  const stale = { ...latest, source: "Old channel", date: "2026-12-01", topic: "videos" };
  const snapshot = { page: { groups: [], videos: [current, stale] } };
  const history = { "2027-01-03": [{ ...current, date: undefined }, { ...stale, date: undefined },
    { ...current, title: "Zigbee review", source: "Radio", url: "https://youtu.be/radio" }] };
  const html = await (await previewDraft(storage(snapshot, history), sunday)).text();
  assert.match(html, /<strong>Videos<\/strong>[\s\S]*Camera setup/);
  assert.doesNotMatch(html, /Router testing|Zigbee review/);
});

test("Sunday revisits Monday's Saturday upload without admitting stale or unpicked videos", () => {
  const picked = { ...older, topic: "videos", date: "2026-12-26T18:00:00Z" };
  const stale = { ...latest, topic: "videos", date: "2026-12-01T18:00:00Z" };
  const unpicked = { ...picked, title: "Weekend tour", url: older.url + "2" };
  const history = { "2026-12-28": [picked, stale] };
  const snapshot = { page: { groups: [], videos: [picked, stale, unpicked] } };
  const draft = buildDraft(snapshot, sunday, new Set([picked.url, stale.url]), history);
  assert.deepEqual(draft.urls, [picked.url]);
  assert.equal(draft.stories[0].date, picked.date);
});

test("empty archive fields recover the original video metadata and channel limit", () => {
  const original = { ...older, source: "Camera lab", excerpt: "Camera installation" };
  const other = { ...latest, source: original.source, date: "2026-12-29" };
  const snapshot = { page: { groups: [], videos: [original, other] } };
  const history = { "2026-12-31": [{ url: original.url, topic: "videos",
    source: "", title: "", image: "", excerpt: "", date: "" }] };
  const draft = buildDraft(snapshot, sunday, new Set([original.url]), history);
  assert.deepEqual(draft.urls, [original.url]);
  for (const key of ["source", "title", "image", "excerpt", "date"]) {
    assert.equal(draft.stories[0][key], original[key]);
  }
});

test("only plausible stored cards and flagged enclosures register video URLs", () => {
  const invalid = [
    { ...news, title: "" }, { ...news, title: "  " }, { ...news, title: 42 },
    { ...news, url: " " }, { ...news, url: 42 }, { ...news, source: "Example Forum" },
  ];
  const snapshot = {
    feeds: [{ name: "Publisher", items: [...invalid, latest].map(item => ({ ...item, video: true })) }],
    page: { groups: [{ id: "diy", items: [news, latest] }], videos: invalid },
  };
  const index = videoIndex(snapshot);
  assert.deepEqual(index.videos, []);
  assert.equal(index.matches(news), false);
  assert.equal(index.matches(latest), true);
  assert.equal(index.matches({ url: 42 }), false);
  const html = renderHome(snapshot);
  assert.match(html, /Audio episode/);
  assert.doesNotMatch(html, /Router testing/);
});

test("only named channels count toward video limits", () => {
  for (const source of [undefined, "", "  ", 42]) {
    const videos = Array.from({ length: 5 }, (_, i) => ({
      ...older, source, title: "  Clip " + i + " ", url: " " + older.url + i + " ",
    }));
    const snapshot = { page: { groups: [], videos } };
    const index = videoIndex(snapshot);
    assert.equal(index.videos.length, 5);
    assert.equal(index.videos[0].title, "Clip 0");
    assert.equal(index.videos[0].url, older.url + "0");
    assert.equal(buildDraft(snapshot, friday).stories.length, 3);
  }
});

test("a dateless pick from today is available before 08:00 AST in weekly previews", async () => {
  const early = new Date("2026-12-30T05:30:00Z");
  const history = { "2026-12-30": [{ ...older, topic: "videos", date: undefined }] };
  const response = await previewDraft(storage({ page: { groups: [] } }, history), early, "weekly");
  assert.match(await response.text(), /<strong>Videos<\/strong>[\s\S]*Camera setup/);
});

test("video history only records parseable dates", () => {
  for (const date of ["invalid", " ", null, {}, 12]) {
    const snapshot = { page: { groups: [], videos: [{ ...older, date }] } };
    const [record] = buildDraft(snapshot, friday).stories;
    assert.equal(Object.hasOwn(record, "date"), false);
  }
});
