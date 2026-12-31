// Only these category listings can supply the forum shelf. Keep the RSS URLs
// as stable feed identities for KV, the source directory and OPML.
const showcases = new Map([
  ["https://community.home-assistant.io/c/community-guides/51.rss", 51],
  ["https://community.home-assistant.io/c/blueprints-exchange/53.rss", 53],
  ["https://community.home-assistant.io/c/projects/frontend/34.rss", 34],
  ["https://forum.openwrt.org/c/community-builds-projects-packages/11.rss", 11],
]);

export function showcaseCategory(feed) {
  return showcases.get(feed?.feed_url);
}

// Old page groups and newsletter history may have only a source name or URL.
// The two official announcement feeds share hosts with user discussions.
const forumUrl = /^https?:\/\/(?:(?:community\.home-assistant\.io|forum\.[^/]+|(?:[\w-]+\.)*reddit\.com|arctic-shift\.photon-reddit\.com)\/|(?:www\.)?thethingsnetwork\.org\/forum\/)/i;
export function isForumPost(item, feed) {
  const source = feed?.name || item?.source || "";
  const feedUrl = feed?.feed_url || item?.feed_url;
  if (source === "OpenWrt release and security announcements" || source === "Proxmox Forum: Announcements" ||
      feedUrl === "https://forum.openwrt.org/c/announcements/14.rss" ||
      feedUrl === "https://forum.proxmox.com/forums/announcements.7/index.rss") return false;
  return /^(?:Home Assistant Community\b|r\/)|\bforum\b/i.test(source) ||
    ["discourse", "arctic-shift"].includes(feed?.intake || item?.intake) ||
    item?.topic === "forums" || item?.topic === "community" ||
    forumUrl.test(feedUrl) || forumUrl.test(item?.url);
}

// Popular support threads can also be listed in a project category.
const helpOrMeta = /^\s*(?:about\b|(?:need|seeking|please) help\b|help (?:with|needed)\b|how (?:can|do) I\b)|\bsupport thread\b|[?？]\s*$/i;

export function qualifiesForForum(topic, category) {
  return !!category && topic?.category_id === category &&
    typeof topic.title === "string" && !!topic.title.trim() &&
    !topic.pinned && !topic.pinned_globally && !helpOrMeta.test(topic.title) &&
    Number.isSafeInteger(topic.like_count) && (topic.like_count >= 5 ||
      (topic.like_count >= 3 && Number.isSafeInteger(topic.views) && topic.views >= 300));
}
