import test from "node:test";
import assert from "node:assert/strict";
import { faviconLinks } from "../functions/_favicons.js";
import { isShort } from "../functions/_editorial.js";
import { capAggregate, fetchOne, filterStoryImages, renderFeedsJson, SHORT_CACHE, videoIndex, isVideo, mergeResults, parseFeed, prepareAggregate, renderFeedsPage } from "../functions/_feeds.js";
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

test("classify video hosts and channel feeds independently of embeds and enclosures", () => {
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
  assert.deepEqual(items.map(item => isVideo(item)), [false, false]);
  assert.deepEqual(prepared.feeds.flatMap(feed => feed.items.map(item => item.video)), [false, true, true]);
  assert.deepEqual(prepared.page.videos.map(item => item.title), [latest.title, older.title]);
  assert.deepEqual(prepared.page.groups.flatMap(group => group.items.map(item => item.title)), [news.title]);
});

test("prepared video list is capped, deduplicated and included in the UTF-8 byte budget", () => {
  const items = Array.from({ length: 70 }, (_, i) => ({ ...older, title: (i < 5 ? "#short " : "Vid ") + i, url: older.url + i }));
  const snapshot = prepareAggregate({ feeds: items.map((item, i) => ({
    ...feeds[1], name: "Channel " + i, items: [item, item],
  })) });
  assert.equal(new Set(snapshot.page.videos.map(item => item.url)).size, 60);
  assert.equal(snapshot.page.videos.length, 60);
  assert.ok(snapshot.page.videos.every(item => !item.title.includes("#short")));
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
    assert.ok(!draft.html.includes(faviconLinks));
    assert.equal(html, draft.html.replace("</head>", faviconLinks + "</head>"));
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
  const channelCard = { ...latest, source: "Channel" };
  const snapshot = { feeds: [null, 2, ...feeds], page: { videos: [
    null, "junk", {}, { ...older, source: "Example Forum" }, channelCard,
  ] } };
  const index = videoIndex(snapshot);
  assert.deepEqual(index.videos, [channelCard]);
  assert.equal(index.matches({ title: "Missing link" }), false);
  assert.doesNotMatch(renderFeedsPage({}, snapshot), /Camera setup/);
  assert.match(renderFeedsPage({}, snapshot), /1 video</);
  assert.doesNotMatch(renderFeedsPage({}, { ...prepared, updating: true }), /href="#videos"|id="videos"/);
});

test("the rendered home view determines navigation and cache lifetime", async () => {
  const request = new Request("https://hanews.org/?topic=videos");
  assert.match(renderHome({ feeds: [] }), /href="#our-guides">Our Guides/);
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
  const stale = { ...latest, url: "https://vimeo.com/789", source: "Old channel", date: "2026-12-01", topic: "videos" };
  const snapshot = { page: { groups: [], videos: [current, stale] } };
  const history = { "2027-01-03": [{ ...current, date: undefined }, { ...stale, date: undefined },
    { ...current, title: "Zigbee review", source: "Radio", url: "https://youtu.be/radio" }] };
  const html = await (await previewDraft(storage(snapshot, history), sunday)).text();
  assert.match(html, /<strong>Videos<\/strong>[\s\S]*Camera setup/);
  assert.doesNotMatch(html, /Router testing|Zigbee review/);
});

test("Sunday revisits Monday's Saturday upload without admitting stale or unpicked videos", () => {
  const picked = { ...older, topic: "videos", date: "2026-12-26T18:00:00Z" };
  const stale = { ...latest, url: "https://vimeo.com/789", topic: "videos", date: "2026-12-01T18:00:00Z" };
  const unpicked = { ...picked, title: "Weekend tour", url: older.url + "2" };
  const history = { "2026-12-28": [picked, stale] };
  const snapshot = { page: { groups: [], videos: [picked, stale, unpicked] } };
  const draft = buildDraft(snapshot, sunday, new Set([picked.url, stale.url]), history);
  assert.deepEqual(draft.urls, [picked.url]);
  assert.equal(draft.stories[0].date, picked.date);
});

test("empty archive fields recover the original video metadata and channel limit", () => {
  const original = { ...older, source: "Camera lab", excerpt: "Camera installation" };
  const other = { ...latest, url: "https://vimeo.com/456", source: original.source, date: "2026-12-29" };
  const snapshot = { page: { groups: [], videos: [original, other] } };
  const history = { "2026-12-31": [{ url: original.url, topic: "videos",
    source: "", title: "", image: "", excerpt: "", date: "" }] };
  const draft = buildDraft(snapshot, sunday, new Set([original.url]), history);
  assert.deepEqual(draft.urls, [original.url]);
  for (const key of ["source", "title", "image", "excerpt", "date"]) {
    assert.equal(draft.stories[0][key], original[key]);
  }
});

test("malformed cards and stale flags cannot turn news URLs into video matches", () => {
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
  assert.equal(index.matches(latest), false);
  assert.equal(index.matches({ url: 42 }), false);
  const html = renderHome(snapshot);
  assert.match(html, /Audio episode/);
  assert.match(html, /Router testing/);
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

test("WordPress GIF and demo enclosures remain news before and after the Worker corrects old flags", () => {
  const articles = [
    ["SimpleHomelab", "TWIL 2026 Wk49: Cloudflare Full vs Full Strict SSL Mistake",
      "https://www.simplehomelab.com/cloudflare-full-vs-full-strict/", "https://media.giphy.com/media/example/giphy.mp4"],
    ["SmartHomeScene", "SwitchBot Lock Ultra Max Review",
      "https://smarthomescene.com/reviews/switchbot-lock-ultra-max/", "https://smarthomescene.com/uploads/speed-test-max-mode.mp4"],
  ];
  const publishers = articles.map(([name, title, url, clip]) => {
    const feed_url = new URL("/feed/", url).href;
    const { items } = parseFeed(`<rss><channel><item><title>${title}</title><link>${url}</link>
      <pubDate>Thu, 31 Dec 2026 14:00:00 GMT</pubDate>
      <enclosure url="${clip}" type="video/mp4" /></item></channel></rss>`, feed_url);
    assert.equal(items[0].video, undefined);
    assert.equal(isVideo(items[0]), false);
    return { name, feed_url, category: "Home Assistant", items: [{ ...items[0], video: true }] };
  });
  const stale = {
    imagesFiltered: true,
    feeds: [...publishers, feeds[0]],
    page: { groups: [], videos: [
      { ...publishers[0].items[0], source: publishers[0].name, topic: "home-assistant" },
      { ...older, video: false },
    ] },
  };
  const refreshed = prepareAggregate(stale);
  assert.deepEqual(refreshed.feeds.slice(0, 2).map(feed => feed.items[0].video), [false, false]);
  for (const snapshot of [stale, refreshed]) {
    const index = videoIndex(snapshot);
    assert.deepEqual(index.videos.map(item => item.url), [older.url]);
    const [sections, videos] = renderFeedsPage({}, snapshot).split('id="videos"');
    const json = renderFeedsJson({}, snapshot);
    assert.deepEqual(json.videos.map(item => item.url), [older.url]);
    for (const [, title, url] of articles) {
      assert.equal(index.matches({ title, url }), false);
      assert.equal(index.matches({ title, url, video: true }), false);
      assert.ok(renderHome(snapshot).includes(title));
      assert.ok(!renderHome(snapshot, "videos").includes(title));
      assert.ok(sections.includes(title) && !videos.includes(title));
      assert.ok(json.categories.some(category => category.items.some(item => item.url === url)));
      for (const now of [friday, sunday]) {
        const draft = buildDraft(snapshot, now);
        const story = draft.stories.find(item => item.url === url);
        assert.ok(story && story.topic !== "videos");
        assert.equal(draft.stories.filter(item => item.url === url).length, 1);
        assert.deepEqual(draft.stories.filter(item => item.topic === "videos").map(item => item.url), [older.url]);
      }
    }
  }
});

test("a channel's non-video URL does not classify another publisher's copy as video", () => {
  const channel = { ...latest, source: "Channel", video: true };
  const article = { ...latest, source: "Publisher", video: true };
  const snapshot = { feeds: [feeds[1]], page: {
    groups: [{ id: "diy", items: [article] }], videos: [channel],
  } };
  const index = videoIndex(snapshot);
  assert.equal(index.matches(channel), true);
  assert.equal(index.matches(article), false);
  assert.match(renderHome(snapshot), /Router testing/);
  assert.deepEqual(buildDraft(snapshot, friday).stories.map(item => item.topic), ["diy"]);
});

test("video exclusions use whole words and keep integrations and floor care", () => {
  const rejected = ["DIY #sHoRt", "Home Assistant #SHORTS!", "Keurig Alta", "Nespresso",
    "Coffee maker", "Coffee machines", "Espresso", "Air fryer", "Countertop blenders", "Cooking recipes",
    "Instant Pot", "Toaster oven", "Kitchen gadgets", "Kitchen blender", "Cooking dinner",
    "Best Breville review", "DeLonghi", "De'Longhi", "De’Longhi", "Cuisinart", "Mr. Coffee",
    "Coffee grinder", "Coffee system", "Ninja Creami", "Ninja Luxe", "Ninja DualBrew",
    "Electric kettle", "Ice maker", "Slow cooker", "Pressure cooker", "Microwave oven",
    "Air fryer recipes", "Solar coffee maker #Shorts"];
  const kept = ["Home Assistant espresso machine automation", "Smart kitchen leak sensor",
    "Robot vacuum", "Floor mop", "Cookbook server on a homelab", "Router #shortcuts",
    "10 Docker Compose Recipes Every Homelab Needs", "5 UniFi Firewall Recipes", "Node-RED Recipes",
    "Designing 3D Printed Enclosures in Blender", "Stop Cooking Your Mini PC SSDs",
    "Running Proxmox on a Toaster", "Useful Recipes", "Getting started with Blender",
    "Cooking your SSD", "The Toaster", "Wireless earbuds review",
    ...["Networking", "UniFi", "OpenWrt", "Security camera", "Solar", "Battery", "Energy", "DIY",
      "Homelab", "Docker", "Proxmox", "Linux", "NAS", "3D printing", "Raspberry Pi", "Matter",
      "HomeKit", "Node-RED", "Open-source"].map(term => term + " coffee machine project")];
  for (const title of [...rejected, ...kept]) {
    const snapshot = { feeds: [{ name: "YouTube: Just A Dad Approved", items: [{ ...older, title }] }] };
    assert.equal(videoIndex(snapshot).videos.length, Number(kept.includes(title)), title);
  }
});

test("old video cards are filtered and backfilled before channel limits without leaking to news", () => {
  const source = "YouTube: Just A Dad Approved";
  const items = ["Keurig Alta", "Sensor #short", "Network tour", "Robot vacuum", "Floor mop", "DIY sensor"]
    .map((title, i) => ({ ...older, source, title, url: i === 2 ? "https://youtube.com/shorts/xyz" : older.url + i }));
  const raw = { feeds: [{ name: source, medium: "youtube", items }] };
  const rejected = items.slice(0, 3);
  const stale = { ...raw, page: { videos: rejected, groups: [{ id: "diy", items: rejected }] } };
  const fresh = prepareAggregate(raw);
  const expected = items.slice(3).map(item => item.title);
  assert.ok(fresh.feeds[0].items.every(item => item.video));
  assert.deepEqual(fresh.page.videos.map(item => item.title), expected);
  for (const snapshot of [stale, fresh]) {
    const json = renderFeedsJson({}, snapshot);
    assert.deepEqual(json.videos.map(item => item.title), expected);
    const tab = renderHome(snapshot, "videos");
    const html = renderFeedsPage({}, snapshot);
    for (const title of expected) assert.ok(tab.includes(title) && html.includes(title));
    for (const output of [renderHome(snapshot), tab, html, JSON.stringify(json)]) {
      assert.doesNotMatch(output, /Keurig Alta|Sensor #short|Network tour/);
    }
    for (const now of [friday, sunday]) {
      assert.deepEqual(buildDraft(snapshot, now).stories.map(item => item.title), ["Robot vacuum"]);
    }
  }
  const history = { "2026-12-30": [...rejected.map(item => ({ ...item, source: item.title })), items[3]] };
  const roundup = buildDraft({ page: { groups: [] } }, sunday, new Set(), history);
  assert.deepEqual(roundup.stories.map(item => item.title), ["Robot vacuum"]);
});

test("fresh and retained feeds both recompute stale video flags after merging", () => {
  const publishers = ["SimpleHomelab", "SmartHomeScene"].map(name => ({
    name, feed_url: "https://" + name + ".com/feed", ok: true,
    items: [{ ...news, video: true }, { ...older, video: false }],
  }));
  const merged = mergeResults({ feeds: publishers }, [publishers[0], { ...publishers[1], ok: false, items: [] }]);
  assert.deepEqual(merged.map(feed => feed.retained), [false, true]);
  const result = prepareAggregate({ feeds: merged });
  assert.deepEqual(result.feeds.map(feed => feed.items.map(item => item.video)), [[false, true], [false, true]]);
});

test("malformed stored URLs do not break Shorts detection", () => {
  assert.equal(isShort({ title: "Camera setup", url: "https://[" }), false);
  assert.equal(isShort({ title: "Camera #Short", url: "https://[" }), true);
  assert.deepEqual(videoIndex({ page: { videos: [{ ...older, url: "https://[" }, older] } }).videos, [older]);
});

test("YouTube stores full videos from all 15 entries while written feeds keep their parsing limits", async () => {
  const entries = Array.from({ length: 15 }, (_, i) => {
    const title = i < 5 ? "Clip #Shorts" : i === 5 ? "Breville review" : "Project " + i;
    const path = i === 6 ? "shorts/6" : "watch?v=" + i;
    return `<entry><title>${title}</title><link href="https://youtube.com/${path}"/>
      <updated>2026-12-${String(i + 1).padStart(2, "0")}T12:00:00Z</updated></entry>`;
  });
  const xml = "<feed>" + entries.join("") + "</feed>";
  const options = { fetch: async () => new Response(xml) };
  const channel = await fetchOne({ feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=a" }, options);
  const expected = Array.from({ length: 8 }, (_, i) => "Project " + (14 - i));
  assert.deepEqual(channel.items.map(item => item.title), expected);
  const low = await fetchOne({ medium: "youtube", priority: "low", feed_url: "https://example.org/videos" }, options);
  assert.deepEqual(low.items.map(item => item.title), expected.slice(0, 4));
  const articles = parseFeed(xml.replaceAll("youtube.com", "example.org"), "https://example.org/rss");
  assert.equal(articles.items.length, 8);
  assert.equal(articles.items[0].title, "Project 11");
  assert.equal(articles.items.at(-1).title, "Clip #Shorts");
});
