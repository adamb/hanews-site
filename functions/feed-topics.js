// Topic groups for /feeds. Edit the keyword lists here.
// Classification uses the title first. The summary is checked only for
// distinctive product names, so a passing word in the excerpt does not
// move the story. Reddit items always go to "From the community".
// Buying advice is used only when the title looks like a review, deal,
// comparison, or buying guide. Zigbee and Z-Wave stories go to the shelf.
// If nothing matches, a source with a specific category keeps that topic.
// Smart home news, and anything else unmatched, goes to Smart home.

import { isForumPost } from "./_forums.js";

export const TOPIC_GROUPS = [
  { id: "home-assistant", name: "Home Assistant" },
  { id: "matter-thread", name: "Matter & Thread" },
  { id: "networking", name: "Networking & Wi-Fi" },
  { id: "cameras", name: "Cameras & Security" },
  { id: "energy", name: "Energy & Power" },
  { id: "diy", name: "DIY & Sensors" },
  { id: "smart-home", name: "Smart home" },
  { id: "buying", name: "Buying advice" },
  { id: "community", name: "From the community" },
];

export const SOURCE_DEFAULTS = {
  "Home Assistant": "home-assistant",
  "Matter & Thread": "matter-thread",
  "OpenWrt & networking": "networking",
  "ESPHome & DIY": "diy",
  "LoRaWAN & mesh radio": "diy",
  "Smart home news": "smart-home",
};

// Title rules, checked in this order.
export const TOPIC_RULES = [
  {
    id: "buying",
    keywords: [
      "buying guide",
      "buyer's guide",
      "review",
      "reviewed",
      "deals",
      "should you buy",
      "worth it",
      "worth buying",
      " vs ",
      " vs. ",
    ],
  },
  {
    id: "cameras",
    keywords: [
      "frigate",
      "nvr",
      "camera",
      "cameras",
      "security camera",
      "doorbell",
      "video doorbell",
      "smart lock",
      "door lock",
      "leak sensor",
      "water leak",
      "alarm",
      "alarms",
    ],
  },
  {
    id: "energy",
    keywords: [
      "smart plug",
      "energy monitor",
      "energy monitoring",
      "power meter",
      "backup power",
      "home battery",
      "battery",
      "batteries",
      "solar",
      "ups",
    ],
  },
  {
    id: "matter-thread",
    keywords: ["matter", "thread border", "border router", "openthread", "thread network"],
  },
  {
    id: "networking",
    keywords: [
      "openwrt",
      "wi-fi",
      "wifi",
      "vlan",
      "iot network",
      "failover",
      "access point",
      "travel router",
      "mesh router",
    ],
  },
  {
    id: "diy",
    keywords: [
      "esphome",
      "esp32",
      "esp8266",
      "tasmota",
      "lorawan",
      "lora",
      "meshtastic",
      "meshcore",
    ],
  },
  {
    id: "home-assistant",
    keywords: ["home assistant", "home-assistant", "nabu casa", "hass"],
  },
];

// Distinctive names that may also match in the summary.
const SUMMARY_KEYWORDS = {
  cameras: ["frigate", "doorbell", "smart lock"],
  energy: ["smart plug", "energy monitor", "home battery"],
  "matter-thread": ["border router", "openthread"],
  networking: ["openwrt", "travel router"],
  diy: ["esphome", "esp32", "tasmota", "meshtastic", "meshcore", "lorawan"],
  "home-assistant": ["home assistant", "nabu casa"],
};

export function isCommunityItem(item, feed) {
  const intake = (feed && (feed.intake || feed.type || feed.format)) || (item && item.intake) || "";
  if (intake === "arctic-shift") return true;
  const url = String((item && item.url) || (feed && feed.feed_url) || "");
  return /reddit\.com\/r\//i.test(url) || /arctic-shift\.photon-reddit\.com/i.test(url);
}

export function isDemotedStory(item) {
  return /\b(zigbee|z-wave|zwave)\b/i.test(String((item && item.title) || ""));
}

function keywordHit(text, keyword) {
  const escaped = keyword.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
  return new RegExp("(^|[^a-z0-9])" + escaped + "([^a-z0-9]|$)", "i").test(text);
}

function buyingTitle(title) {
  if (/^(the\s+)?best\b/i.test(title)) return true;
  if (/\bbest\b.+\b(for|to buy|of 20\d\d)\b/i.test(title)) return true;
  return TOPIC_RULES[0].keywords.some((word) => keywordHit(title, word));
}

export function classifyItem(item, feed) {
  if (isCommunityItem(item, feed)) return "community";
  if (isForumPost(item, feed)) return "forums";
  if (isDemotedStory(item)) return "shelf";
  const title = String((item && item.title) || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
  const excerpt = String((item && item.excerpt) || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
  if (buyingTitle(title)) return "buying";
  for (const rule of TOPIC_RULES) {
    if (rule.id === "buying") continue;
    if (rule.keywords.some((word) => keywordHit(title, word))) return rule.id;
  }
  for (const rule of TOPIC_RULES) {
    const extra = SUMMARY_KEYWORDS[rule.id] || [];
    if (extra.some((word) => keywordHit(excerpt, word))) return rule.id;
  }
  const category = (feed && feed.category) || (item && item.category) || "";
  return SOURCE_DEFAULTS[category] || "smart-home";
}

export function topicName(id) {
  const group = TOPIC_GROUPS.find((entry) => entry.id === id);
  return group ? group.name : id;
}
