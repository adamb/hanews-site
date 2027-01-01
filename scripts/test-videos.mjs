import test from "node:test";
import assert from "node:assert/strict";
import { capAggregate, isVideo, parseFeed, prepareAggregate, renderFeedsPage } from "../functions/_feeds.js";
import { renderHome } from "../functions/_home.js";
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
  const snapshot = prepareAggregate({ feeds: [{ ...feeds[1], items: [items[0], ...items] }] });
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
    assert.match(before, /href="#videos">Videos<\/a><\/nav>/);
    assert.match(before, /Audio episode/);
    assert.doesNotMatch(before, /Camera setup|Router testing/);
    if (kind !== "raw") assert.match(before, /1 story/);
    assert.match(after, /2 stories[\s\S]*Router testing[\s\S]*i\.ytimg\.com[\s\S]*Camera setup/);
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
    const history = { "2026-12-29": [old, { ...clips[5], url: older.url, topic: "videos" }] };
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
