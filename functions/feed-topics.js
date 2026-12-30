// Topic groups for /feeds. Edit the keyword lists here.
// Each item is classified from its title and summary. The first matching
// group wins. Reddit items always go to "From the community".
// Buying advice is used only when a buying keyword matches.
// If nothing matches, a source with a specific category keeps that topic.
// Smart home news, and anything else unmatched, goes to Smart home.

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

// Source category -> group, used only when no keyword matches.
// Smart home news has no specific topic, so those items fall through to Smart home.
export const SOURCE_DEFAULTS = {
  "Home Assistant": "home-assistant",
  "Matter & Thread": "matter-thread",
  "OpenWrt & networking": "networking",
  "ESPHome & DIY": "diy",
  "LoRaWAN & mesh radio": "diy",
  "Smart home news": "smart-home",
};

// Checked in this order. Buying phrases come first so a review or deal
// stays in Buying advice even when the product is a camera or a plug.
export const TOPIC_RULES = [
  {
    id: "buying",
    keywords: [
      "buying guide",
      "buyer's guide",
      "best",
      "review",
      "reviewed",
      "deal",
      "deals",
      "vs",
      "worth it",
      "should you buy",
      "price",
    ],
  },
  {
    id: "cameras",
    keywords: [
      "frigate",
      "nvr",
      "camera",
      "cameras",
      "doorbell",
      "video doorbell",
      "smart lock",
      "door lock",
      "leak sensor",
      "water leak",
      "alarm",
      "security camera",
    ],
  },
  {
    id: "energy",
    keywords: [
      "smart plug",
      "energy monitor",
      "energy monitoring",
      "power meter",
      "ups",
      "backup power",
      "solar",
      "battery",
      "batteries",
      "home battery",
    ],
  },
  {
    id: "matter-thread",
    keywords: ["matter", "thread", "border router", "thread border"],
  },
  {
    id: "networking",
    keywords: [
      "openwrt",
      "wi-fi",
      "wifi",
      "wi fi",
      "mesh wi-fi",
      "mesh wifi",
      "vlan",
      "iot network",
      "failover",
      "access point",
      "travel router",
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
      "sensor",
      "sensors",
    ],
  },
  {
    id: "home-assistant",
    keywords: [
      "home assistant",
      "home-assistant",
      "hass",
      "automation",
      "automations",
      "dashboard",
      "dashboards",
      "integration",
      "integrations",
      "nabu casa",
      "blueprint",
    ],
  },
];

export function isCommunityItem(item, feed) {
  const intake = (feed && (feed.intake || feed.type || feed.format)) || (item && item.intake) || "";
  if (intake === "arctic-shift") return true;
  const url = String((item && item.url) || (feed && feed.feed_url) || "");
  return /reddit\.com\/r\//i.test(url) || /arctic-shift\.photon-reddit\.com/i.test(url);
}

function keywordHit(text, keyword) {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
  return new RegExp("(^|[^a-z0-9])" + escaped + "([^a-z0-9]|$)", "i").test(text);
}

export function classifyItem(item, feed) {
  if (isCommunityItem(item, feed)) return "community";
  const text = (String((item && item.title) || "") + " " + String((item && item.excerpt) || ""))
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
  for (const rule of TOPIC_RULES) {
    if (rule.keywords.some((word) => keywordHit(text, word))) return rule.id;
  }
  const category = (feed && feed.category) || (item && item.category) || "";
  return SOURCE_DEFAULTS[category] || "smart-home";
}

export function topicName(id) {
  const group = TOPIC_GROUPS.find((entry) => entry.id === id);
  return group ? group.name : id;
}
