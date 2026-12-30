# HA News feeds v3

Prepared 2026-12-30 8:20 AM AST. Neon ran in Adam's T3 on Roux (port 3773) using Antigravity / gemini-4-neon. Local research output only; the repository and live site were not changed.

## Counts

- Neon candidates: **192** (162 in its primary list, 30 in its unverified list).
- Independently verified from the box: **162** valid RSS/Atom feeds with a post in the 60 days before verification (since 2026-10-31).
- Added: **141** (14 high, 48 normal, 79 low priority).
- Rejected: **51**.
- Merged list: **70 existing + 141 new = 211**. All existing entries are unchanged.

| Category | Existing | Added | Total |
|---|---:|---:|---:|
| Home Assistant | 19 | 65 | 84 |
| Matter & Thread | 7 | 16 | 23 |
| OpenWrt & networking | 7 | 20 | 27 |
| ESPHome & DIY | 9 | 17 | 26 |
| LoRaWAN & mesh radio | 11 | 12 | 23 |
| Smart home news | 17 | 11 | 28 |

## Top 10 additions

1. **Home Assistant Community: Community Guides** — Curated, high-signal troubleshooting guides and step-by-step fixes written by experienced Home Assistant community members. (https://community.home-assistant.io/c/community-guides/51.rss)
2. **Home Assistant Community: Matter/Thread** — Real-world troubleshooting for pairing Matter devices, Thread border routers, and multi-admin setups in Home Assistant. (https://community.home-assistant.io/c/configuration/matter-thread/59.rss)
3. **Home Network Guy** — Exceptional step-by-step guides on OPNsense, isolated IoT VLANs for Home Assistant/Matter, and NUT automatic UPS shutdowns. (https://homenetworkguy.com/index.xml)
4. **Dong Knows Tech** — Independent, plain-language Wi-Fi 6E/7 router reviews, mesh buying advice, and home networking explainers. (https://dongknows.com/feed/)
5. **YouTube: vCloudInfo** — Real-world Home Assistant troubleshooting, local failover tricks, HVAC monitoring, and everyday automation ideas. (https://www.youtube.com/feeds/videos.xml?channel_id=UC301G8JJFzY0BZ_0lshpKpQ)
6. **J-Rat Tech Works** — Practical step-by-step ESP32 and Home Assistant DIY builds, including Wi-Fi motion sensing and USB UPS monitoring. (https://jrattechworks.com/feed/)
7. **YouTube: Gridless Geek** — Practical tutorials comparing Meshtastic and MeshCore, flashing Heltec/RAK boards, and configuring solar repeaters. (https://www.youtube.com/feeds/videos.xml?channel_id=UC1Ys9f3Gq9Nle8SEjBKyMbQ)
8. **YouTube: LifeHackster** — No-nonsense real-world testing of PoE/Wi-Fi security cameras, video doorbells, smart locks, and local-storage NVR kits. (https://www.youtube.com/feeds/videos.xml?channel_id=UCr3zseJE_oWODbaDStGIayg)
9. **GearBrain** — Plain-language smart-home device reviews and homeowner buying guides covering locks, security, and appliances. (https://www.gearbrain.com/feeds/feed.rss)
10. **YouTube: This Smart House** — Practical DIY Home Assistant panels, wall dashboards, local automation guides, and smart-home hardware tests. (https://www.youtube.com/feeds/videos.xml?channel_id=UCGaAf70zQAa01a_r_k1XJ1Q)

## Integration notes

- New categories were mapped to the six existing categories. Buying guides went into Smart home news; self-hosting went into Home Assistant.
- GitHub releases, industry and hardware launches, and Hackaday project feeds are low priority with status deprioritize, matching the existing collapsed shelf.
- No subreddits were added because Arctic Shift could not be verified. Retry those candidates through Arctic Shift later; do not switch them to Reddit RSS.
- These added feeds exceed the refresh worker's 800,000-byte read limit: Home Assistant Android Companion releases, Spook for Home Assistant releases, Smart Home Insider Podcast, OpenThread releases, HomeTech.fm Podcast. The current production parser successfully read entries from the truncated response of each of these feeds.
- The expanded catalog takes the hourly worker from 70 to 211 sources. Check Cloudflare subrequest limits and run a background refresh before publishing.

## Rejected candidates

- **YouTube: Chris Maher** — Mostly LED matrix and electronics experiments, little practical home automation.
- **YouTube: DroneBot Workshop** — General beginner electronics tutorials; recent posts are not home automation.
- **YouTube: Michael Klements** — Mostly 3D printing and general computer hardware.
- **Tailscale Blog** — Mostly company announcements and developer or enterprise news.
- **CNX Software: LoRa** — Substantial article overlap with the existing CNX Software: Meshtastic feed (13 shared articles).
- **YouTube: Amateur Radio Channel (VK3TBS)** — Mostly amateur radio.
- **MeshCore CLI releases** — Developer-oriented CLI changelog; more useful MeshCore release feeds are already included.
- **Reticulum Network Stack releases** — Specialized decentralized radio networking changelog, peripheral to the home.
- **Jeff Geerling Blog** — Recent posts are mostly general computing, with little home automation.
- **IT's FOSS: Self-Hosting** — Recent posts cover general self-hosted apps such as team messaging.
- **2.5 Admins Podcast** — General Linux system administration and security podcast.
- **LINUX Unplugged Podcast** — General Linux podcast; only occasionally covers Home Assistant.
- **YouTube: Christian Lempa** — Mostly general homelab architecture, Ansible, and clustering.
- **YouTube: Jim's Garage** — Mostly general homelab storage and virtualization.
- **Ollama releases** — Release changelog for general-purpose software with limited connection to home automation.
- **Open WebUI releases** — Release changelog for general-purpose software with limited connection to home automation.
- **Uptime Kuma releases** — Release changelog for general-purpose software with limited connection to home automation.
- **Homepage Dashboard releases** — Release changelog for general-purpose software with limited connection to home automation.
- **Nginx Proxy Manager releases** — Release changelog for general-purpose software with limited connection to home automation.
- **Pangolin releases** — Release changelog for general-purpose software with limited connection to home automation.
- **Beszel releases** — Release changelog for general-purpose software with limited connection to home automation.
- **Seeed Studio Blog: Home Assistant** — Verification failed: HTTP 403.
- **Seeed Studio Blog: Meshtastic** — Verification failed: HTTP 403.
- **Last Minute Engineers** — Verification failed: HTTP 403.
- **PCMag: Smart Home** — Verification failed: HTTP 403.
- **Wirecutter** — Verification failed: HTTP 403.
- **Vulpo: This Week in Home Assistant** — Supplied URL is a website, not an RSS/Atom feed; no alternate feed link found on the page.
- **Matterhome.io** — Supplied URL is a website, not an RSS/Atom feed; no alternate feed link found on the page.
- **LoRa Mesh Devices Blog** — Supplied URL is a website, not an RSS/Atom feed; no alternate feed link found on the page.
- **EastMesh Field Notes** — Supplied URL is a website, not an RSS/Atom feed; no alternate feed link found on the page.
- **Homey Blog** — Supplied URL is a website, not an RSS/Atom feed; no alternate feed link found on the page.
- **TechHive** — Invalid XML; the site now redirects to PCWorld.
- **19 subreddits** — Could not verify through Arctic Shift (HTTP 500 errors and redirect loops): r/frigate_nvr, r/smarthome, r/reolinkcam, r/Scrypted, r/RobotVacuums, r/ThreadProtocol, r/musicassistant, r/WLED, r/tasmota, r/esp32, r/Ubiquiti, r/opnsense, r/pihole, r/Tailscale, r/LoRaWAN, r/selfhosted, r/Proxmox, r/homelab, r/LocalLLaMA.

SmartHomeScene, previously omitted for frequent Zigbee coverage, was reconsidered: its recent posts are mostly broader Home Assistant guides and device reviews. It was added at normal priority.
