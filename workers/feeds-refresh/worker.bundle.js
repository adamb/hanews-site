// data/feeds.json
var feeds_default = {
  generated_at: "2026-11-16T23:55:00-04:00",
  generated_at_ast: "2026-11-16 11:55 PM AST",
  stale_cutoff: "2026-09-17",
  stale_window_days: 60,
  user_agent: "HANewsBot/1.0 (+https://hanews.org/feeds)",
  categories: [
    "Home Assistant",
    "Matter & Thread",
    "OpenWrt & networking",
    "ESPHome & DIY",
    "LoRaWAN & mesh radio",
    "Smart home news"
  ],
  counts: {
    "Home Assistant": 19,
    "Matter & Thread": 7,
    "OpenWrt & networking": 7,
    "ESPHome & DIY": 9,
    "LoRaWAN & mesh radio": 11,
    "Smart home news": 17
  },
  counts_by_status: {
    keep: 14,
    deprioritize: 20,
    add: 31,
    replace: 5
  },
  counts_by_priority: {
    high: 23,
    low: 20,
    normal: 27
  },
  total: 70,
  arctic_shift: {
    endpoint: "https://arctic-shift.photon-reddit.com/api/posts/search",
    fields: "title,created_utc,score,id,selftext,subreddit",
    user_agent_ok: "HANewsBot/1.0 (+https://hanews.org/feeds)",
    score_lag_hours: 36,
    score_lag_evidence: "On 16 Nov 2026, 11:50 PM AST, the newest 40 r/homeassistant and r/HomeNetworking posts were almost all still score 1; quieter subs (r/openwrt, r/esphome) showed real scores sooner. Apply min_score only to posts older than 36 hours.",
    quirks: [
      "HTTP 422 on some param combos; retry with epoch-seconds `after` and limit=25 (see hanews-site/scripts/topic-explore.py fetch_arctic).",
      "Do not request fields=permalink (HTTP 400: not a valid field). Build links from id: https://www.reddit.com/r/{sub}/comments/{id}/.",
      "HTTP 200 with an empty list means the sub is not carried, not that it is quiet.",
      "subreddit names are case-insensitive for carried subs (esphome and Esphome returned the same posts)."
    ],
    carried_relevant: [
      "homeassistant",
      "openwrt",
      "esphome",
      "meshtastic",
      "MatterProtocol",
      "homekit",
      "HomeNetworking",
      "homeautomation",
      "meshcore"
    ],
    carried_but_not_recommended: [
      "smarthome",
      "unifi",
      "Ubiquiti",
      "zigbee",
      "SmartThings",
      "tasmota"
    ],
    not_carried: [
      "MatterSmartHome",
      "matter",
      "zwave"
    ],
    note_on_docs: "topic-explore.py comments said r/SmartThings was uncarried; on this probe it returned 16 posts. r/matter and r/zwave were still empty."
  },
  feeds: [
    {
      name: "Home Assistant blog",
      site_url: "https://www.home-assistant.io/blog/",
      feed_url: "https://www.home-assistant.io/atom.xml",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "keep",
      priority: "high",
      why: "Official blog; still the primary first-party HA source.",
      newest_item_title: "No device left behind: Home Assistant Connect AUX-2",
      newest_item_date: "2026-11-10T20:00:01-04:00",
      newest_item_date_ast: "2026-11-10 8:00 PM AST",
      newest_item_date_utc: "2026-11-11T00:00:01+00:00",
      sample_titles: [
        "No device left behind: Home Assistant Connect AUX-2",
        "2026.11: A lot in store!",
        "Naming things in Home Assistant, shaped by your feedback",
        "\u201CWhat the Heck?!\u201D 2026: Everyone at home gets a say",
        "Everything Smart Home joins Works with Home Assistant"
      ],
      http_status: 200,
      notes: "Official blog; primary HA source. Date-only midnight UTC stamps appear the previous evening in AST.",
      cors_browser_fetch: false
    },
    {
      name: "Nabu Casa News",
      site_url: "https://www.nabucasa.com/news/",
      feed_url: "https://www.nabucasa.com/news/feed.xml",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "keep",
      priority: "high",
      why: "Official Nabu Casa product news (Cloud/Link, hardware). Low volume, relevant.",
      newest_item_title: "Cloud becomes Link",
      newest_item_date: "2026-10-01T20:00:00-04:00",
      newest_item_date_ast: "2026-10-01 8:00 PM AST",
      newest_item_date_utc: "2026-10-02T00:00:00+00:00",
      sample_titles: [
        "Cloud becomes Link",
        "We now make the best repeaters",
        "One more step to ending e-waste",
        "Changes to Home Assistant Green pricing",
        "Get the most of Cloud in 2026"
      ],
      http_status: 200,
      notes: "Official Nabu Casa news. Rel=alternate is /news/feed.xml (not /feed/ or /rss.xml). CORS allows *.",
      cors_browser_fetch: true
    },
    {
      name: "Home Assistant Contributors blog",
      site_url: "https://contributors.home-assistant.io/blog",
      feed_url: "https://contributors.home-assistant.io/blog/rss.xml",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Developer/breaking-change posts (deprecated constants, Linux capabilities). Useful for operators, not the how-to pieces Adam clicks. Keep at the bottom.",
      newest_item_title: "Deprecated device info constants",
      newest_item_date: "2026-11-09T20:00:00-04:00",
      newest_item_date_ast: "2026-11-09 8:00 PM AST",
      newest_item_date_utc: "2026-11-10T00:00:00+00:00",
      sample_titles: [
        "Deprecated device info constants",
        "Revised standard event types for button event entities",
        "Apps will lose four default Linux capabilities",
        "Live dashboard demos on any web page",
        "Undefined sentinel changes"
      ],
      http_status: 200,
      notes: "Developer/breaking-change posts. https://developers.home-assistant.io/blog/rss.xml redirects here.",
      cors_browser_fetch: false
    },
    {
      name: "Home Assistant Core releases",
      site_url: "https://github.com/home-assistant/core/releases",
      feed_url: "https://github.com/home-assistant/core/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Release-note / beta stream. The official blog already covers stables. Deprioritize so changelogs do not crowd how-tos.",
      newest_item_title: "2026.11.2",
      newest_item_date: "2026-11-16T16:03:59-04:00",
      newest_item_date_ast: "2026-11-16 4:03 PM AST",
      newest_item_date_utc: "2026-11-16T20:03:59+00:00",
      sample_titles: [
        "2026.11.2",
        "2026.11.1",
        "2026.11.0",
        "2026.11.0b6",
        "2026.11.0b5"
      ],
      http_status: 200,
      notes: "Includes betas; consider filtering pre-releases on the page if the list is noisy.",
      cors_browser_fetch: false
    },
    {
      name: "Home Assistant OS releases",
      site_url: "https://github.com/home-assistant/operating-system/releases",
      feed_url: "https://github.com/home-assistant/operating-system/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Release-note / beta stream. The official blog already covers stables. Deprioritize so changelogs do not crowd how-tos.",
      newest_item_title: "Home Assistant OS 18.5",
      newest_item_date: "2026-11-09T06:18:29-04:00",
      newest_item_date_ast: "2026-11-09 6:18 AM AST",
      newest_item_date_utc: "2026-11-09T10:18:29+00:00",
      sample_titles: [
        "Home Assistant OS 18.5",
        "Home Assistant OS 18.5.rc1",
        "Home Assistant OS 18.4",
        "Home Assistant OS 18.4.rc2",
        "Home Assistant OS 18.4.rc1"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false
    },
    {
      name: "Home Assistant Supervisor releases",
      site_url: "https://github.com/home-assistant/supervisor/releases",
      feed_url: "https://github.com/home-assistant/supervisor/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Release-note / beta stream. The official blog already covers stables. Deprioritize so changelogs do not crowd how-tos.",
      newest_item_title: "2026.11.0",
      newest_item_date: "2026-11-06T10:13:23-04:00",
      newest_item_date_ast: "2026-11-06 10:13 AM AST",
      newest_item_date_utc: "2026-11-06T14:13:23+00:00",
      sample_titles: [
        "2026.11.0",
        "2026.10.5",
        "2026.10.4",
        "2026.10.3",
        "2026.10.2"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false
    },
    {
      name: "Local Smart Home Guide",
      site_url: "https://localsmarthomeguide.com/",
      feed_url: "https://localsmarthomeguide.com/feed.xml",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "Plain-language weekly notes and buying advice for a local Home Assistant stack (deals to beat, AUX-2, old Echo Shows as HA panels).",
      newest_item_title: "Black Friday smart home deals for Home Assistant: the prices to beat",
      newest_item_date: "2026-11-15T20:00:00-04:00",
      newest_item_date_ast: "2026-11-15 8:00 PM AST",
      newest_item_date_utc: "2026-11-16T00:00:00+00:00",
      sample_titles: [
        "Black Friday smart home deals for Home Assistant: the prices to beat",
        "Google Wallet's new digital home key covers the lock on my front door",
        "Local smart home this week: Connect AUX-2 launches, and old Echo Shows become Home Assistant panels",
        "Updated notes: Raspberry Pi Zero 2 W + reSpeaker 2-Mic HAT (Wyoming Satellite)",
        "Home Assistant Connect AUX-2: a $69 PoE box for Bluetooth, serial gear, audio and a remote Z-Wave stick"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: null
    },
    {
      name: "OHF Daily",
      site_url: "https://paulusschoutsen.nl/ohf-daily/",
      feed_url: "https://paulusschoutsen.nl/ohf-daily/rss.xml",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "Paulus Schoutsen's daily, plain-language digest of what actually changed in Home Assistant, ESPHome, Music Assistant and energy features.",
      newest_item_title: "Home Assistant separates grid and solar battery charging",
      newest_item_date: "2026-11-16T01:09:42-04:00",
      newest_item_date_ast: "2026-11-16 1:09 AM AST",
      newest_item_date_utc: "2026-11-16T05:09:42+00:00",
      sample_titles: [
        "Home Assistant separates grid and solar battery charging",
        "Linux Voice Assistant encrypts its connection to Home Assistant",
        "Squeezebox speakers join mixed Music Assistant listening groups",
        "Music Assistant finds an artist\u2019s popular songs beyond your library",
        "Trimlight Edge Pro lights gain local Home Assistant control"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: null
    },
    {
      name: "Frenck",
      site_url: "https://frenck.dev/",
      feed_url: "https://frenck.dev/rss/",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Home Assistant core-team writing with practical explainers (HACS becoming Marketplace, automation modes) plus occasional open-source commentary.",
      newest_item_title: "HACS is now the Home Assistant Marketplace, and you'll barely notice",
      newest_item_date: "2026-10-26T12:38:59-04:00",
      newest_item_date_ast: "2026-10-26 12:38 PM AST",
      newest_item_date_utc: "2026-10-26T16:38:59+00:00",
      sample_titles: [
        "HACS is now the Home Assistant Marketplace, and you'll barely notice",
        "More power, less complexity",
        "Open source won. That is why LGTM stopped being enough",
        "Automation modes in Home Assistant: Why the default isn't your friend",
        "A smart home will not save the planet"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: null
    },
    {
      name: "Kiril Peyanski Blog",
      site_url: "https://peyanski.com/",
      feed_url: "https://peyanski.com/feed/",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Practical HA tips and gadget lists (dashboard tricks, Marketplace/HACS, AliExpress picks). How-to voice.",
      newest_item_title: "10 Home Assistant gadgets I\u2019m checking for AliExpress 11.11, plus discount codes",
      newest_item_date: "2026-11-11T04:30:00-04:00",
      newest_item_date_ast: "2026-11-11 4:30 AM AST",
      newest_item_date_utc: "2026-11-11T08:30:00+00:00",
      sample_titles: [
        "10 Home Assistant gadgets I\u2019m checking for AliExpress 11.11, plus discount codes",
        "Ollama Cloud Pricing: What My Home Assistant AI Could Cost",
        "Stop Memorizing Home Assistant Trigger IDs in Automation Editor",
        "Home Assistant Marketplace: What Happens to HACS",
        "I Turned My Home Assistant Dashboard Into an AI Photo Frame"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: null
    },
    {
      name: "Derek Seaman: Home Assistant",
      site_url: "https://www.derekseaman.com/tag/home-assistant/",
      feed_url: "https://www.derekseaman.com/tag/home-assistant/feed",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "Category-scoped (not the whole blog, which also covers VMware). Practical HA + iOS + Proxmox, including UPS shutdown \u2014 close to Adam's UPS-backup interest. Use the tag feed.",
      newest_item_title: "Onvis Smart Wall Outlet T20 Review",
      newest_item_date: "2026-11-07T17:47:13-04:00",
      newest_item_date_ast: "2026-11-07 5:47 PM AST",
      newest_item_date_utc: "2026-11-07T21:47:13+00:00",
      sample_titles: [
        "Onvis Smart Wall Outlet T20 Review",
        "iOS 27 Flips the Script: Home Assistant Can Now Control Your Apple Devices",
        "Home Assistant OS: Proxmox VE 9 Quick Start Guide",
        "Home Assistant: iOS Focus Mode Automations (2027 Edition)",
        "Home Assistant Notifications That Run Apple Shortcuts (Yes, Really)"
      ],
      http_status: 200,
      notes: "Do not use /category/home-assistant/feed (that one is a comments feed). /tag/home-assistant/feed is the article feed.",
      cors_browser_fetch: null
    },
    {
      name: "Open Home Foundation blog",
      site_url: "https://www.openhomefoundation.org/blog/",
      feed_url: "https://www.openhomefoundation.org/blog/feed.xml",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Low-volume official foundation posts (privacy, Community Day, IFA). Not weekly how-tos, but first-party context. Keep below the practical blogs.",
      newest_item_title: "Eight volunteers walk into a trade fair: Our community at IFA 2026",
      newest_item_date: "2026-10-05T20:00:00-04:00",
      newest_item_date_ast: "2026-10-05 8:00 PM AST",
      newest_item_date_utc: "2026-10-06T00:00:00+00:00",
      sample_titles: [
        "Eight volunteers walk into a trade fair: Our community at IFA 2026",
        "Big Tech ruined the cloud, so we\u2019re renaming ours",
        "Making room for privacy, choice, and sustainability at IFA 2026",
        "The countdown to Community Day 2026 starts now!",
        "Anonymous and open to all: The Home Assistant survey dataset"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: null
    },
    {
      name: "Home Assistant Podcast",
      site_url: "https://hasspodcast.io/",
      feed_url: "https://hasspodcast.io/feed/",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Long-form interviews about real HA homes and new releases. Podcast, not articles; include but do not treat as the same click-target as How-To Geek pieces.",
      newest_item_title: "115 Zigbee Devices and a Home That Knows Who\u2019s Where with William Devereux",
      newest_item_date: "2026-11-10T14:00:00-04:00",
      newest_item_date_ast: "2026-11-10 2:00 PM AST",
      newest_item_date_utc: "2026-11-10T18:00:00+00:00",
      sample_titles: [
        "115 Zigbee Devices and a Home That Knows Who\u2019s Where with William Devereux",
        "Home Assistant 2026.11 turns HACS into Marketplace, and adds target exclusions",
        "Dan Built His Own Smart Switches and Connected Them to Home Assistant",
        "Jason\u2019s Home Assistant Smart Home That Watches Birds and Tracks Visitors",
        "A Baby Who Wouldn\u2019t Sleep Started Maayan\u2019s Home Assistant Journey"
      ],
      http_status: 200,
      notes: "Podcast feed.",
      cors_browser_fetch: null
    },
    {
      name: "YouTube: mostlychris",
      site_url: "https://www.youtube.com/@mostlychris",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCXEa_Gzl2zjhb7K6xflyrWQ",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "Recent videos are exactly the practical stack: AUX-2, dashboards, ESPHome speakers, Aqara presence sensors, HA 2026.11 Marketplace.",
      newest_item_title: "Home Assistant Connect AUX-2: Make Not-So-Smart Devices Smart",
      newest_item_date: "2026-11-11T18:15:04-04:00",
      newest_item_date_ast: "2026-11-11 6:15 PM AST",
      newest_item_date_utc: "2026-11-11T22:15:04+00:00",
      sample_titles: [
        "Home Assistant Connect AUX-2: Make Not-So-Smart Devices Smart",
        "Goodbye HACS. Hello Marketplace \u2014 Home Assistant 2026.11",
        "The Easiest Way to Build a Home Assistant Dashboard? Meet Panalume",
        "This Tiny ESPHome Device Makes Dumb Speakers Smart (Apollo CAST-1)",
        "Aqara FP400 Review: 60GHz Radar, 8 Zones, One Sensor"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: null,
      medium: "youtube"
    },
    {
      name: "YouTube: Smart Home Junkie",
      site_url: "https://www.youtube.com/@SmartHomeJunkie",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCVtQ4AOSmCFUuvixddYiSxw",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "Plain HA how-tos (the setting almost everyone forgets, Frigate cameras, release highlights). Blog RSS exists but TLS fails from this network (local issuer); use the YouTube feed.",
      newest_item_title: "The most important setting in Home Assistant almost everybody forgets!",
      newest_item_date: "2026-11-13T11:00:13-04:00",
      newest_item_date_ast: "2026-11-13 11:00 AM AST",
      newest_item_date_utc: "2026-11-13T15:00:13+00:00",
      sample_titles: [
        "The most important setting in Home Assistant almost everybody forgets!",
        "Frigate + Home Assistant: Face Recognition on a Budget Shelly camera!",
        "Home Assistant Just Changed HACS Forever. Here's What You Need to Know",
        "The perfect Home Assistant sensor display! Install Awtrix NG on the Ulanzi TC002 Tutorial.",
        "Home Assistant 2026.10 - My Favorite New Features"
      ],
      http_status: 200,
      notes: "Companion blog https://www.smarthomejunkie.net/feed/ failed TLS verification (unable to get local issuer certificate) with HANewsBot from this host. YouTube feed is clean.",
      cors_browser_fetch: null,
      medium: "youtube"
    },
    {
      name: "YouTube: Mark Watt Tech",
      site_url: "https://www.youtube.com/@MarkWattTech",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCQRm_z7seHnGsBiWDNEWr6A",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "What-to-buy reviews in an HA context (Aqara U600 lock, Reolink local AI, HA-certified presence sensors).",
      newest_item_title: "FINALLY\u2026 A GREAT Smart Lock for UK Doors! (Aqara U600)",
      newest_item_date: "2026-11-02T15:00:50-04:00",
      newest_item_date_ast: "2026-11-02 3:00 PM AST",
      newest_item_date_utc: "2026-11-02T19:00:50+00:00",
      sample_titles: [
        "FINALLY\u2026 A GREAT Smart Lock for UK Doors! (Aqara U600)",
        "Everything Presence Is OFFICIALLY Home Assistant Certified!",
        "So Long HACS... Home Assistant 2026.11 Changes Everything!",
        "IFA 2026 was an absolute blast! \u{1F92F}\u{1F525}",
        "Reolink Is Going All In On Local AI (IFA 2026)"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: null,
      medium: "youtube"
    },
    {
      name: "YouTube: Everything Smart Home",
      site_url: "https://www.youtube.com/@EverythingSmartHome",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCrVLgIniVg6jW38uVqDRIiQ",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "Reliable 'everything new in Home Assistant YYYY.MM' monthly recaps, plus occasional house projects.",
      newest_item_title: "Everything New In Home Assistant 2026.11!",
      newest_item_date: "2026-11-04T15:21:49-04:00",
      newest_item_date_ast: "2026-11-04 3:21 PM AST",
      newest_item_date_utc: "2026-11-04T19:21:49+00:00",
      sample_titles: [
        "Everything New In Home Assistant 2026.11!",
        "Everything New In Home Assistant 2026.10!",
        "Everything New In Home Assistant 2026.9!",
        "Everything New In Home Assistant 2026.8!",
        "We Found More Hidden Damage Behind the Walls"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: null,
      medium: "youtube"
    },
    {
      name: "YouTube: The Hook Up",
      site_url: "https://www.youtube.com/@TheHookUp",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UC2gyzKcHbYfqoXA5xbyGXtQ",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Long-running HA/camera channel. Recent output is projector-heavy; still worth it for UniFi Protect / ONVIF and deal-tracking videos. Filter mentally when the titles drift to AV.",
      newest_item_title: "Projector Advertising Is Broken. I'm Fixing It",
      newest_item_date: "2026-11-06T12:42:37-04:00",
      newest_item_date_ast: "2026-11-06 12:42 PM AST",
      newest_item_date_utc: "2026-11-06T16:42:37+00:00",
      sample_titles: [
        "Projector Advertising Is Broken. I'm Fixing It",
        "Watch BEFORE You Buy a Portable Projector in 2026",
        "UniFi Protect 7.3 + ONVIF Cameras... Is It Finally Time?",
        "Prime Big Deals Day BEST Deals 2026 - Price Tracked and Tested!",
        "Best Ultra Short Throw Projectors 2026 - Don't Miss This One"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: null,
      medium: "youtube"
    },
    {
      name: "r/homeassistant",
      site_url: "https://www.reddit.com/r/homeassistant/",
      feed_url: "https://arctic-shift.photon-reddit.com/api/posts/search?subreddit=homeassistant",
      category: "Home Assistant",
      format: "arctic-shift",
      intake: "arctic-shift",
      status: "replace",
      priority: "normal",
      why: "Replaces reddit.com/r/homeassistant/.rss, which 429s when several subs are fetched together. Arctic Shift carried 40 posts in a 7-day window from this host with HANewsBot. High volume and support-thread noise; min_score 15 after 36h is required or the river is 'how do I start' posts.",
      newest_item_title: null,
      newest_item_date: null,
      newest_item_date_ast: null,
      newest_item_date_utc: null,
      sample_titles: [],
      http_status: 200,
      notes: "Do not also poll reddit.com or old.reddit RSS for this sub. old.reddit .rss returned 403 with this UA. Intake is Arctic Shift, not reddit.com RSS. Scores lag ~36 hours, so apply min_score only to posts older than min_score_age_hours; newer posts will otherwise look like score 1. 422 on some param combos: retry with epoch-seconds `after` and limit=25. Construct permalinks from id. Do not request field=permalink (HTTP 400).",
      cors_browser_fetch: false,
      type: "arctic-shift",
      subreddit: "homeassistant",
      arctic: {
        endpoint: "https://arctic-shift.photon-reddit.com/api/posts/search",
        fields: "title,created_utc,score,id,selftext,subreddit",
        after: "168h",
        limit: 60,
        min_score: 15,
        min_score_age_hours: 36,
        link_template: "https://www.reddit.com/r/{subreddit}/comments/{id}/"
      }
    },
    {
      name: "Matter Alpha",
      site_url: "https://www.matteralpha.com/",
      feed_url: "https://www.matteralpha.com/feed",
      category: "Matter & Thread",
      format: "rss",
      intake: "rss",
      status: "keep",
      priority: "high",
      why: "Independent Matter/Thread/HA coverage. Keep; mixed product news but closer to a reader than CSA.",
      newest_item_title: "SwitchBot Hub 4 adds Kata AI and Matter control \u2014 while Curtain Track 4 automates your curtains",
      newest_item_date: "2026-11-16T18:00:00-04:00",
      newest_item_date_ast: "2026-11-16 6:00 PM AST",
      newest_item_date_utc: "2026-11-16T22:00:00+00:00",
      sample_titles: [
        "SwitchBot Hub 4 adds Kata AI and Matter control \u2014 while Curtain Track 4 automates your curtains",
        "Aqara\u2019s Floor Lamp T1 launches in China with Matter over Thread and 18-zone color",
        "Google Wallet now supports Aliro digital home keys \u2014 Android can finally unlock compatible smart locks",
        "Nordic\u2019s new nRF71 chips combine Wi-Fi, Thread and AI \u2014 with Sub-GHz coming next",
        "Home Assistant Connect AUX-2 review: Best value addition to HA users"
      ],
      http_status: 200,
      notes: "Independent Matter/Thread/Home Assistant coverage. matteralpha.com/feed/ canonicalizes here.",
      cors_browser_fetch: false
    },
    {
      name: "XDA: Matter tag",
      site_url: "https://www.xda-developers.com/tag/matter/",
      feed_url: "https://www.xda-developers.com/feed/tag/matter/",
      category: "Matter & Thread",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "Best new Matter feed for Adam's taste: Thread vs Wi-Fi latency, leak sensors and locks, leaving Tuya cloud, HA as the one Matter app. Category-scoped.",
      newest_item_title: "Matter promised one app for every smart home, but only Home Assistant actually delivered it for me",
      newest_item_date: "2026-11-12T09:01:21-04:00",
      newest_item_date_ast: "2026-11-12 9:01 AM AST",
      newest_item_date_utc: "2026-11-12T13:01:21+00:00",
      sample_titles: [
        "Matter promised one app for every smart home, but only Home Assistant actually delivered it for me",
        "Home Assistant's latest update makes Matter leak sensors and locks worth setting up",
        "I switched my smart devices to Thread instead of Wi-Fi, and latency disappeared",
        "I ditched Tuya's cloud latency for Matter, and my smart home finally responds instantly",
        "I wouldn't build another smart home without Zigbee, even with Matter everywhere"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: null
    },
    {
      name: "Homekit News",
      site_url: "https://homekitnews.com/",
      feed_url: "https://homekitnews.com/feed/",
      category: "Matter & Thread",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Consumer HomeKit/Matter product coverage (Thread blinds, SwitchBot tracks, Eufy cams). Launch-heavy, but useful 'what exists to buy' signal.",
      newest_item_title: "Nexshade Announces Matter Over Thread Retrofit Blind Motor W/ IP65 Rating",
      newest_item_date: "2026-11-13T07:48:45-04:00",
      newest_item_date_ast: "2026-11-13 7:48 AM AST",
      newest_item_date_utc: "2026-11-13T11:48:45+00:00",
      sample_titles: [
        "Nexshade Announces Matter Over Thread Retrofit Blind Motor W/ IP65 Rating",
        "Atonemo Streamplayer w/ AirPlay 2, Google Cast (review)",
        "SwitchBot Launches Curtain Track 4 With Up to 12 Months of Battery Life",
        "Yeelight\u2019s Ambient Smart Lamp S2 Offers Matter Over Thread, Portable Lighting",
        "Eufy Launches TrackLight Cam S1 With Auto-Tracking Spotlight"
      ],
      http_status: 200,
      notes: "Launch/announcement heavy; not a how-to blog.",
      cors_browser_fetch: null
    },
    {
      name: "Connectivity Standards Alliance",
      site_url: "https://csa-iot.org/newsroom/",
      feed_url: "https://csa-iot.org/feed/",
      category: "Matter & Thread",
      format: "rss",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Industry/standards newsroom (Zigbee product-building, Aliro reference designs). Worked with HANewsBot on this probe (200) after a prior 403. Deprioritize \u2014 not the pieces Adam clicks.",
      newest_item_title: "How to Build a Zigbee Product",
      newest_item_date: "2026-11-16T15:08:36-04:00",
      newest_item_date_ast: "2026-11-16 3:08 PM AST",
      newest_item_date_utc: "2026-11-16T19:08:36+00:00",
      sample_titles: [
        "How to Build a Zigbee Product",
        "Merging Matter connectivity with AI for next-generation home appliances",
        "Aliro: Unlocking the future of smart locks with an ST reference design",
        "Aliro Comes to Google. And Nuki is Ready.",
        "Google Wallet can finally unlock your front door"
      ],
      http_status: 200,
      notes: "May 403 from some networks/Pages. Do not use /newsroom/feed/ (comments).",
      cors_browser_fetch: false
    },
    {
      name: "Matter SDK releases",
      site_url: "https://github.com/project-chip/connectedhomeip/releases",
      feed_url: "https://github.com/project-chip/connectedhomeip/releases.atom",
      category: "Matter & Thread",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "SDK changelog, not homeowner reading. Deprioritize.",
      newest_item_title: "v1.6.1.0 Release",
      newest_item_date: "2026-09-25T08:38:51-04:00",
      newest_item_date_ast: "2026-09-25 8:38 AM AST",
      newest_item_date_utc: "2026-09-25T12:38:51+00:00",
      sample_titles: [
        "v1.6.1.0 Release",
        "v1.7-te2: TC_CNET_4_29: ConnectNetwork test with PDC (#74170)",
        "v1.6.0.0 Release",
        "v1.5.1.0 Release",
        "v1.5.0.1 Release"
      ],
      http_status: 200,
      notes: "Official connectedhomeip/Matter SDK releases. Skip matter.js releases.atom; it is daily alpha snapshot noise.",
      cors_browser_fetch: false
    },
    {
      name: "r/MatterProtocol",
      site_url: "https://www.reddit.com/r/MatterProtocol/",
      feed_url: "https://arctic-shift.photon-reddit.com/api/posts/search?subreddit=MatterProtocol",
      category: "Matter & Thread",
      format: "arctic-shift",
      intake: "arctic-shift",
      status: "replace",
      priority: "normal",
      why: "Replaces the reddit.com RSS entry. Arctic Shift carries this sub (12 posts in 7 days). Quieter than r/homeassistant; min_score 5 is enough. r/matter and r/MatterSmartHome return 200 with an empty list and are not carried.",
      newest_item_title: null,
      newest_item_date: null,
      newest_item_date_ast: null,
      newest_item_date_utc: null,
      sample_titles: [],
      http_status: 200,
      notes: " Intake is Arctic Shift, not reddit.com RSS. Scores lag ~36 hours, so apply min_score only to posts older than min_score_age_hours; newer posts will otherwise look like score 1. 422 on some param combos: retry with epoch-seconds `after` and limit=25. Construct permalinks from id. Do not request field=permalink (HTTP 400).",
      cors_browser_fetch: false,
      type: "arctic-shift",
      subreddit: "MatterProtocol",
      arctic: {
        endpoint: "https://arctic-shift.photon-reddit.com/api/posts/search",
        fields: "title,created_utc,score,id,selftext,subreddit",
        after: "168h",
        limit: 60,
        min_score: 5,
        min_score_age_hours: 36,
        link_template: "https://www.reddit.com/r/{subreddit}/comments/{id}/"
      }
    },
    {
      name: "r/homekit",
      site_url: "https://www.reddit.com/r/homekit/",
      feed_url: "https://arctic-shift.photon-reddit.com/api/posts/search?subreddit=homekit",
      category: "Matter & Thread",
      format: "arctic-shift",
      intake: "arctic-shift",
      status: "add",
      priority: "normal",
      why: "Arctic Shift carries r/homekit. Relevant to Matter/Thread Apple homes (HomeView, locks, cameras). Busy; use min_score 15 after 36h or it is support questions.",
      newest_item_title: null,
      newest_item_date: null,
      newest_item_date_ast: null,
      newest_item_date_utc: null,
      sample_titles: [],
      http_status: 200,
      notes: " Intake is Arctic Shift, not reddit.com RSS. Scores lag ~36 hours, so apply min_score only to posts older than min_score_age_hours; newer posts will otherwise look like score 1. 422 on some param combos: retry with epoch-seconds `after` and limit=25. Construct permalinks from id. Do not request field=permalink (HTTP 400).",
      cors_browser_fetch: null,
      type: "arctic-shift",
      subreddit: "homekit",
      arctic: {
        endpoint: "https://arctic-shift.photon-reddit.com/api/posts/search",
        fields: "title,created_utc,score,id,selftext,subreddit",
        after: "168h",
        limit: 60,
        min_score: 15,
        min_score_age_hours: 36,
        link_template: "https://www.reddit.com/r/{subreddit}/comments/{id}/"
      }
    },
    {
      name: "OpenWrt release and security announcements",
      site_url: "https://forum.openwrt.org/c/announcements/14",
      feed_url: "https://forum.openwrt.org/c/announcements/14.rss",
      category: "OpenWrt & networking",
      format: "rss",
      intake: "rss",
      status: "keep",
      priority: "high",
      why: "Official announcements (releases, security, outages). Keep as the primary OpenWrt source.",
      newest_item_title: "OpenWrt.org offline due to PHP CVEs",
      newest_item_date: "2026-10-21T05:50:17-04:00",
      newest_item_date_ast: "2026-10-21 5:50 AM AST",
      newest_item_date_utc: "2026-10-21T09:50:17+00:00",
      sample_titles: [
        "OpenWrt.org offline due to PHP CVEs",
        "OpenWrt 25.12.6 - Service Release",
        "OpenWrt 24.10.8 - Service Release",
        "OpenWrt 25.12.5 - Service Release",
        "OpenWrt 24.10.7 - Service Release"
      ],
      http_status: 200,
      notes: "Official announcements category. Discourse dates can reflect topic activity, not first post. The forum rate-limits crawlers; poll at most hourly with an identifiable User-Agent. Do not also poll latest.rss or posts.rss (support noise).",
      cors_browser_fetch: false
    },
    {
      name: "OpenWrt releases",
      site_url: "https://github.com/openwrt/openwrt/releases",
      feed_url: "https://github.com/openwrt/openwrt/releases.atom",
      category: "OpenWrt & networking",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "GitHub tag stream; announcements already cover stables. Keep but low so it does not duplicate the forum feed.",
      newest_item_title: "v25.12.6",
      newest_item_date: "2026-10-19T05:43:09-04:00",
      newest_item_date_ast: "2026-10-19 5:43 AM AST",
      newest_item_date_utc: "2026-10-19T09:43:09+00:00",
      sample_titles: [
        "v25.12.6",
        "v24.10.8",
        "v25.12.5",
        "v24.10.7",
        "v25.12.4"
      ],
      http_status: 200,
      notes: "Prefer this over tags.atom (duplicate) and commits/main.atom (too noisy).",
      cors_browser_fetch: false
    },
    {
      name: "GL.iNet blog",
      site_url: "https://www.gl-inet.com/blog/",
      feed_url: "https://www.gl-inet.com/en-us/blogs/blog.atom",
      category: "OpenWrt & networking",
      format: "atom",
      intake: "rss",
      status: "keep",
      priority: "normal",
      why: "Travel-router vendor blog. Some useful product news, but often launch/PR. Keep below official OpenWrt.",
      newest_item_title: "GL.iNet Comet Q and Comet X Are Now Available at Micro Center",
      newest_item_date: "2026-11-10T21:00:00-04:00",
      newest_item_date_ast: "2026-11-10 9:00 PM AST",
      newest_item_date_utc: "2026-11-11T01:00:00+00:00",
      sample_titles: [
        "GL.iNet Comet Q and Comet X Are Now Available at Micro Center",
        "GL.iNet Introduces Umino D1 Mini & Pro Travel Dashcams, Opens VIP Reservations Ahead of Kickstarter Launch",
        "GL.iNet Launches Mango 2 (GL-MG1300), a Dual-band Mini Travel Router",
        "GL.iNet and ExpressVPN Launch Fortify, a High-Performance VPN Router for Secure Home Connectivity",
        "GL.iNet Unveils Award-Winning Travel Tech at IFA 2026"
      ],
      http_status: 200,
      notes: "Discovered from gl-inet.com/blog/ and blog.gl-inet.com. Common /blog/feed/ paths 404.",
      cors_browser_fetch: false
    },
    {
      name: "CNX Software: OpenWrt",
      site_url: "https://www.cnx-software.com/news/openwrt/",
      feed_url: "https://www.cnx-software.com/news/openwrt/feed/",
      category: "OpenWrt & networking",
      format: "rss",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Board/SoC launch news ($26 Banana Pi router, etc.). Worked on this probe (200) after a prior 403. Adam skips chip/launch news \u2014 deprioritize and put at the bottom.",
      newest_item_title: "$26 Banana Pi BPI-RT2 WiFi 6 router board features Realtek RTL8198D dual-core MIPS SoC",
      newest_item_date: "2026-10-29T20:00:14-04:00",
      newest_item_date_ast: "2026-10-29 8:00 PM AST",
      newest_item_date_utc: "2026-10-30T00:00:14+00:00",
      sample_titles: [
        "$26 Banana Pi BPI-RT2 WiFi 6 router board features Realtek RTL8198D dual-core MIPS SoC",
        "GL.iNet Mango 2 mini travel router features AC1300 WiFi 5 and dual Gigabit Ethernet",
        "Dragonwing FWA Gen 6 Elite Platform combines 5G Advanced, NR-NTN, and tri-band Wi-Fi 8",
        "Avaota F2 \u2013 Allwinner V861 RISC-V SBC targets AI cameras with PTZ and audio support",
        "OpenMANET \u2013 A higher-bandwidth Meshtastic alternative leveraging 802.11ah WiFi HaLow"
      ],
      http_status: 200,
      notes: "May 403 from some networks/Pages.",
      cors_browser_fetch: false
    },
    {
      name: "Hackaday: OpenWrt",
      site_url: "https://hackaday.com/tag/openwrt/",
      feed_url: "https://hackaday.com/tag/openwrt/feed/",
      category: "OpenWrt & networking",
      format: "rss",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Hack write-ups (e-waste x86 routers). Adam skips this style. Deprioritize.",
      newest_item_title: "DIY Router on x86 E-Waste: OpenWrt and OPNsense",
      newest_item_date: "2026-09-21T10:00:43-04:00",
      newest_item_date_ast: "2026-09-21 10:00 AM AST",
      newest_item_date_utc: "2026-09-21T14:00:43+00:00",
      sample_titles: [
        "DIY Router on x86 E-Waste: OpenWrt and OPNsense",
        "This Week in Security: Baked-in Malware, Freezers Not Freezing, Zoom Snoops Clipboards, and AI Makes Things Worse, Faster",
        "This Week in Security: What\u2019s in a name, the AI Bugpocalypse Hits Everyone, OpenWRT flaws, and Duress Passwords",
        "Linux Fu: Upcycling an Old Router",
        "Revisiting Making Your Own Internet Router in 2026"
      ],
      http_status: 200,
      notes: "Do not use /blog/tag/.../feed/ (comments). Skip the untagged Hackaday site feed (too broad).",
      cors_browser_fetch: false
    },
    {
      name: "r/openwrt",
      site_url: "https://www.reddit.com/r/openwrt/",
      feed_url: "https://arctic-shift.photon-reddit.com/api/posts/search?subreddit=openwrt",
      category: "OpenWrt & networking",
      format: "arctic-shift",
      intake: "arctic-shift",
      status: "replace",
      priority: "normal",
      why: "Replaces reddit.com RSS (429-prone). Arctic Shift carried 33 posts in 7 days. Quieter than HA; min_score 8 after 36h.",
      newest_item_title: null,
      newest_item_date: null,
      newest_item_date_ast: null,
      newest_item_date_utc: null,
      sample_titles: [],
      http_status: 200,
      notes: " Intake is Arctic Shift, not reddit.com RSS. Scores lag ~36 hours, so apply min_score only to posts older than min_score_age_hours; newer posts will otherwise look like score 1. 422 on some param combos: retry with epoch-seconds `after` and limit=25. Construct permalinks from id. Do not request field=permalink (HTTP 400).",
      cors_browser_fetch: false,
      type: "arctic-shift",
      subreddit: "openwrt",
      arctic: {
        endpoint: "https://arctic-shift.photon-reddit.com/api/posts/search",
        fields: "title,created_utc,score,id,selftext,subreddit",
        after: "168h",
        limit: 60,
        min_score: 8,
        min_score_age_hours: 36,
        link_template: "https://www.reddit.com/r/{subreddit}/comments/{id}/"
      }
    },
    {
      name: "r/HomeNetworking",
      site_url: "https://www.reddit.com/r/HomeNetworking/",
      feed_url: "https://arctic-shift.photon-reddit.com/api/posts/search?subreddit=HomeNetworking",
      category: "OpenWrt & networking",
      format: "arctic-shift",
      intake: "arctic-shift",
      status: "add",
      priority: "normal",
      why: "New. Practical home-network questions (Ethernet, mesh, multi-WAN) that overlap Adam's Wi-Fi / dual-ISP interest. Very busy support forum; min_score 15 after 36h is mandatory. Newest 40 posts on this probe were almost all still score 1.",
      newest_item_title: null,
      newest_item_date: null,
      newest_item_date_ast: null,
      newest_item_date_utc: null,
      sample_titles: [],
      http_status: 200,
      notes: " Intake is Arctic Shift, not reddit.com RSS. Scores lag ~36 hours, so apply min_score only to posts older than min_score_age_hours; newer posts will otherwise look like score 1. 422 on some param combos: retry with epoch-seconds `after` and limit=25. Construct permalinks from id. Do not request field=permalink (HTTP 400).",
      cors_browser_fetch: null,
      type: "arctic-shift",
      subreddit: "HomeNetworking",
      arctic: {
        endpoint: "https://arctic-shift.photon-reddit.com/api/posts/search",
        fields: "title,created_utc,score,id,selftext,subreddit",
        after: "168h",
        limit: 60,
        min_score: 15,
        min_score_age_hours: 36,
        link_template: "https://www.reddit.com/r/{subreddit}/comments/{id}/"
      }
    },
    {
      name: "ESPHome blog",
      site_url: "https://esphome.io/blog/",
      feed_url: "https://esphome.io/blog/rss.xml",
      category: "ESPHome & DIY",
      format: "rss",
      intake: "rss",
      status: "keep",
      priority: "high",
      why: "Official changelog/blog. Keep as the primary ESPHome source.",
      newest_item_title: "ESPHome 2026.10.0: Native ESP8266 builds and compressed updates",
      newest_item_date: "2026-10-20T20:00:00-04:00",
      newest_item_date_ast: "2026-10-20 8:00 PM AST",
      newest_item_date_utc: "2026-10-21T00:00:00+00:00",
      sample_titles: [
        "ESPHome 2026.10.0: Native ESP8266 builds and compressed updates",
        "ESPHome 2026.9.0: Faster builds and encrypted updates",
        "ESPHome 2026.8.0: Bluetooth on more chips than ever",
        "Community Day 2026: Save the date!",
        "Get ready to start building: The ESPHome Starter Kit is here!"
      ],
      http_status: 200,
      notes: "Official blog/changelog feed advertised on esphome.io. Common /feed.xml and /atom.xml paths 404.",
      cors_browser_fetch: false
    },
    {
      name: "Random Nerd Tutorials",
      site_url: "https://randomnerdtutorials.com/",
      feed_url: "https://randomnerdtutorials.com/feed/",
      category: "ESPHome & DIY",
      format: "rss",
      intake: "rss",
      status: "keep",
      priority: "normal",
      why: "ESP32/Matter/Arduino tutorials. How-to, but more bench-tutorial than 'what to buy for the house'. Keep in this section.",
      newest_item_title: "ESP32 Matter: Temperature and Humidity with BME280 (Arduino) \u2013 Alexa, Apple Home, Google, etc\u2026",
      newest_item_date: "2026-11-12T11:14:59-04:00",
      newest_item_date_ast: "2026-11-12 11:14 AM AST",
      newest_item_date_utc: "2026-11-12T15:14:59+00:00",
      sample_titles: [
        "ESP32 Matter: Temperature and Humidity with BME280 (Arduino) \u2013 Alexa, Apple Home, Google, etc\u2026",
        "ESP-IDF: ESP32 Capacitive Touch Sensor Pins",
        "ESP-IDF: ESP32 Web Server \u2013 Output Control",
        "ESP32 Chip Guide 2026: Which Should You Actually Use? (ESP32 vs ESP32-S3 vs ESP32-C6, etc)",
        "ESP32 with SHT41: Get Temperature and Humidity (Arduino IDE)"
      ],
      http_status: 200,
      notes: "ESP32/Matter/Arduino tutorials. The /tag/esphome/feed/ URL returned an empty feed.",
      cors_browser_fetch: false
    },
    {
      name: "ESPHome releases",
      site_url: "https://github.com/esphome/esphome/releases",
      feed_url: "https://github.com/esphome/esphome/releases.atom",
      category: "ESPHome & DIY",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Includes betas (2026.11.0b5 on this probe). Worked (200) after a prior 429. Official blog already covers stables. Deprioritize.",
      newest_item_title: "2026.11.0b5",
      newest_item_date: "2026-11-16T17:27:41-04:00",
      newest_item_date_ast: "2026-11-16 5:27 PM AST",
      newest_item_date_utc: "2026-11-16T21:27:41+00:00",
      sample_titles: [
        "2026.11.0b5",
        "2026.11.0b4",
        "2026.11.0b3",
        "2026.11.0b2",
        "2026.11.0b1"
      ],
      http_status: 200,
      notes: "May 429 if fetched in a GitHub burst. Official blog is the better reader-facing source.",
      cors_browser_fetch: false
    },
    {
      name: "Espressif Systems",
      site_url: "https://www.espressif.com/",
      feed_url: "https://www.espressif.com/en/rss.xml",
      category: "ESPHome & DIY",
      format: "rss",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Chip-vendor news (ESP-IDF installer, quarterly report). Deprioritize.",
      newest_item_title: "ESP-IDF Installation Manager",
      newest_item_date: "2026-11-05T00:09:02-04:00",
      newest_item_date_ast: "2026-11-05 12:09 AM AST",
      newest_item_date_utc: "2026-11-05T04:09:02+00:00",
      sample_titles: [
        "ESP-IDF Installation Manager",
        "ESP Friends",
        "ESP Chatbot Feedback",
        "Espressif Systems Q3 2026 Report",
        "Espressif Launches ESP-Mosaico, Bringing AI Coding Beyond the Boundaries of Hardware"
      ],
      http_status: 200,
      notes: "Official chip vendor news. CORS allows *.",
      cors_browser_fetch: true
    },
    {
      name: "CNX Software: home automation",
      site_url: "https://www.cnx-software.com/news/home-automation/",
      feed_url: "https://www.cnx-software.com/news/home-automation/feed/",
      category: "ESPHome & DIY",
      format: "rss",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Hardware launch coverage (AUX-2, boards). Worked on this probe after a prior 403. Useful as a hardware radar, not how-tos \u2014 deprioritize.",
      newest_item_title: "$69 Home Assistant Connect AUX-2 controller offers PoE, audio streaming, RS-232 control, Bluetooth proxy, and more",
      newest_item_date: "2026-11-15T20:00:38-04:00",
      newest_item_date_ast: "2026-11-15 8:00 PM AST",
      newest_item_date_utc: "2026-11-16T00:00:38+00:00",
      sample_titles: [
        "$69 Home Assistant Connect AUX-2 controller offers PoE, audio streaming, RS-232 control, Bluetooth proxy, and more",
        "HomeMaster MiniPLC \u2013 An ESP32 DIN-rail PLC controller for Home Assistant",
        "HAUI 3Gang Touch Display is a 7-inch wall-mount Home Assistant dashboard with MQTT support",
        "Arduino Matter Discovery Bundle educational kit combines Arduino Nano Matter with three Modulino modules",
        "FOSDEM 2026 schedule \u2013 Embedded, RISC-V, Robotics, Rust, Open Hardware, and more"
      ],
      http_status: 200,
      notes: "May 403 from some networks/Pages.",
      cors_browser_fetch: false
    },
    {
      name: "Hackaday: ESPHome",
      site_url: "https://hackaday.com/tag/esphome/",
      feed_url: "https://hackaday.com/tag/esphome/feed/",
      category: "ESPHome & DIY",
      format: "rss",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Hack write-ups. Adam skips this style. Deprioritize.",
      newest_item_title: "Bringing a Cloud Based Monitor Home",
      newest_item_date: "2026-11-15T02:00:02-04:00",
      newest_item_date_ast: "2026-11-15 2:00 AM AST",
      newest_item_date_utc: "2026-11-15T06:00:02+00:00",
      sample_titles: [
        "Bringing a Cloud Based Monitor Home",
        "Making CO\u2082 Sensors Fail Visibly, Not Silently",
        "Hacking a Reverse Osmosis Water Filter Through its Smart Faucet",
        "If It Ain\u2019t Broke\u2026 Add Something to It",
        "CardFlix: NFC Cards for Kid-Friendly Streaming Magic"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false
    },
    {
      name: "Shelly Media Center",
      site_url: "https://www.shelly.com/blogs/media-center",
      feed_url: "https://www.shelly.com/blogs/media-center.atom",
      category: "ESPHome & DIY",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Vendor press (revenue growth, IFA, B2B). Not DIY tutorials. Deprioritize or hide.",
      newest_item_title: "Shelly Reports 29.8% Revenue Growth in the third quarter of 2026",
      newest_item_date: "2026-11-11T09:55:34-04:00",
      newest_item_date_ast: "2026-11-11 9:55 AM AST",
      newest_item_date_utc: "2026-11-11T13:55:34+00:00",
      sample_titles: [
        "Shelly Reports 29.8% Revenue Growth in the third quarter of 2026",
        "Shelly and Technical University of Sofia Bring Smart Automation into Engineering Education",
        "Shelly Business Manager: A New B2B Platform",
        "Shelly at IFA 2026: Expanding the Smart Home Through Innovation, Openness and Partnerships",
        "Shelly Expands into Smart Video Monitoring"
      ],
      http_status: 200,
      notes: "Shopify atom feed. blog.shelly.com failed TLS from this network; /blog/feed paths 404. This is the vendor media/press feed, not a DIY tutorial blog.",
      cors_browser_fetch: false
    },
    {
      name: "YouTube: digiblur DIY",
      site_url: "https://www.youtube.com/@digiblurDIY",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UC5ZdPKE2ckcBhljTc2R_qNA",
      category: "ESPHome & DIY",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Mixed: the Reolink Doorbell Gen1 vs Gen2 for Home Assistant comparison matches Adam's camera interest; other videos are flash/hack oriented. Include with that caveat. Blog RSS is stale (last how-to is older than 60 days).",
      newest_item_title: "Reolink Doorbell Gen1 vs Gen2 for Home Assistant: Which One Should You Buy?",
      newest_item_date: "2026-10-29T15:12:35-04:00",
      newest_item_date_ast: "2026-10-29 3:12 PM AST",
      newest_item_date_utc: "2026-10-29T19:12:35+00:00",
      sample_titles: [
        "Reolink Doorbell Gen1 vs Gen2 for Home Assistant: Which One Should You Buy?",
        "A portable what? I failed OG",
        "I Stopped Flashing ESPHome on Sonoff \u2014 OpenEdge Changes Everything",
        "Luba 3 vs Previous Models \u2014 Great Mowers, No Home Assistant MQTT yet?",
        "State of Reviews"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: null,
      medium: "youtube"
    },
    {
      name: "r/esphome",
      site_url: "https://www.reddit.com/r/esphome/",
      feed_url: "https://arctic-shift.photon-reddit.com/api/posts/search?subreddit=esphome",
      category: "ESPHome & DIY",
      format: "arctic-shift",
      intake: "arctic-shift",
      status: "replace",
      priority: "normal",
      why: "Replaces reddit.com RSS. Arctic Shift carries r/esphome and r/Esphome as the same list (24 posts in 7 days). min_score 8 after 36h.",
      newest_item_title: null,
      newest_item_date: null,
      newest_item_date_ast: null,
      newest_item_date_utc: null,
      sample_titles: [],
      http_status: 200,
      notes: " Intake is Arctic Shift, not reddit.com RSS. Scores lag ~36 hours, so apply min_score only to posts older than min_score_age_hours; newer posts will otherwise look like score 1. 422 on some param combos: retry with epoch-seconds `after` and limit=25. Construct permalinks from id. Do not request field=permalink (HTTP 400).",
      cors_browser_fetch: false,
      type: "arctic-shift",
      subreddit: "esphome",
      arctic: {
        endpoint: "https://arctic-shift.photon-reddit.com/api/posts/search",
        fields: "title,created_utc,score,id,selftext,subreddit",
        after: "168h",
        limit: 60,
        min_score: 8,
        min_score_age_hours: 36,
        link_template: "https://www.reddit.com/r/{subreddit}/comments/{id}/"
      }
    },
    {
      name: "Meshtastic blog",
      site_url: "https://meshtastic.org/blog/",
      feed_url: "https://meshtastic.org/blog/rss.xml",
      category: "LoRaWAN & mesh radio",
      format: "rss",
      intake: "rss",
      status: "keep",
      priority: "high",
      why: "Official blog with practical mesh explainers (why a new node cannot see the local mesh, solar power, firmware 2.8). Keep as primary.",
      newest_item_title: "Why your new node might not see your local mesh",
      newest_item_date: "2026-10-12T05:00:00-04:00",
      newest_item_date_ast: "2026-10-12 5:00 AM AST",
      newest_item_date_utc: "2026-10-12T09:00:00+00:00",
      sample_titles: [
        "Why your new node might not see your local mesh",
        "Let's talk about 2.8",
        "Measure power use for a solar Meshtastic node",
        "No Plugins, No Problem: Integrating TAK, Meshtastic, and iOS",
        "Zero-Cost Hops for Favorite Routers"
      ],
      http_status: 200,
      notes: "Official blog. atom.xml is a duplicate. CORS allows *.",
      cors_browser_fetch: true
    },
    {
      name: "RAKwireless News Hub",
      site_url: "https://news.rakwireless.com/",
      feed_url: "https://news.rakwireless.com/rss/",
      category: "LoRaWAN & mesh radio",
      format: "rss",
      intake: "rss",
      status: "keep",
      priority: "normal",
      why: "Mixed vendor news and actually useful explainers (what dBi means, indoor vs outdoor gateways). Keep.",
      newest_item_title: "Antenna Gain Explained: What dBi Actually Means for Your IoT Network",
      newest_item_date: "2026-10-28T10:42:15-04:00",
      newest_item_date_ast: "2026-10-28 10:42 AM AST",
      newest_item_date_utc: "2026-10-28T14:42:15+00:00",
      sample_titles: [
        "Antenna Gain Explained: What dBi Actually Means for Your IoT Network",
        "How to Choose a Gateway for LoRaWAN: Indoor vs Outdoor, 8 vs 16 Channel",
        "What Is LoRaWAN\xAE? How It Works, and When to Use It",
        "RAKwireless Bulletin: Gateway Management, New Hardware, Field Stories & Events",
        "Gateway Mesh in the Real World: Building a LoRaWAN\xAE Network Across an 18-Hectare Industrial Site"
      ],
      http_status: 200,
      notes: "/feed/ redirects here. Skip forum.rakwireless.com/latest.rss (support noise). blog.rakwireless.com failed TLS.",
      cors_browser_fetch: false
    },
    {
      name: "YouTube: Meshtastic",
      site_url: "https://www.youtube.com/@Meshtastic",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UC5Jv4RBu65aQdTg0_bPEcRg",
      category: "LoRaWAN & mesh radio",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Official channel. Mix of firmware livestreams, event clips, and shorts. Worth having next to the blog.",
      newest_item_title: "Could a tiny game keep kids trackable? \u{1F3AE}\u{1F4CD} #meshtastic #GPS #Kids",
      newest_item_date: "2026-11-15T12:47:21-04:00",
      newest_item_date_ast: "2026-11-15 12:47 PM AST",
      newest_item_date_utc: "2026-11-15T16:47:21+00:00",
      sample_titles: [
        "Could a tiny game keep kids trackable? \u{1F3AE}\u{1F4CD} #meshtastic #GPS #Kids",
        "Meshtastic 2.8 Update Livestream",
        "Meshtastic @ LHC Mesh Receipt Printer \u2014 DEF CON 34",
        "DC34 Meshtastic at Rokland Booth! \u{1F916}",
        "Ham Radio Village at DEF CON w/ Josh (HRCC)"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: null,
      medium: "youtube"
    },
    {
      name: "CNX Software: Meshtastic",
      site_url: "https://www.cnx-software.com/news/meshtastic/",
      feed_url: "https://www.cnx-software.com/news/meshtastic/feed/",
      category: "LoRaWAN & mesh radio",
      format: "rss",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Board/launch news (LILYGO kits). Worked on this probe after a prior 403. Deprioritize as hardware-launch radar.",
      newest_item_title: "LILYGO T-Display K230 RISC-V AI dev kit features AMOLED, LoRa, and keyboard with optional LTE-M/NB-IoT cellular connectivity",
      newest_item_date: "2026-10-28T05:00:48-04:00",
      newest_item_date_ast: "2026-10-28 5:00 AM AST",
      newest_item_date_utc: "2026-10-28T09:00:48+00:00",
      sample_titles: [
        "LILYGO T-Display K230 RISC-V AI dev kit features AMOLED, LoRa, and keyboard with optional LTE-M/NB-IoT cellular connectivity",
        "OpenMANET \u2013 A higher-bandwidth Meshtastic alternative leveraging 802.11ah WiFi HaLow",
        "FREE-WILi 2 portable hacking multitool features two RP2350 MCUs, ESP32-C5, ICE40 FPGA, and Raspberry Pi CM0",
        "LILYGO T-Echo Lite Kit adds a keyboard shield to the nrRF52840-based ePaper LoRa and GPS development board",
        "LILYGO T-Echo Card \u2013 A weatherproof, solar-powered, nRF52840-based LoRa + GPS development kit"
      ],
      http_status: 200,
      notes: "May 403 from some networks/Pages.",
      cors_browser_fetch: false
    },
    {
      name: "Hackaday: Meshtastic",
      site_url: "https://hackaday.com/tag/meshtastic/",
      feed_url: "https://hackaday.com/tag/meshtastic/feed/",
      category: "LoRaWAN & mesh radio",
      format: "rss",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Hack write-ups. Deprioritize.",
      newest_item_title: "Meshtastic Pet Tracking",
      newest_item_date: "2026-10-25T07:00:07-04:00",
      newest_item_date_ast: "2026-10-25 7:00 AM AST",
      newest_item_date_utc: "2026-10-25T11:00:07+00:00",
      sample_titles: [
        "Meshtastic Pet Tracking",
        "Meshtastic Sniffer for DragonOS",
        "Pager Converted to Meshtastic Node",
        "FCC ISM Rules May Shatter Lora Mesh Communities",
        "The Hackaday Communicator Badge, Re-Imagined With New Firmware"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false
    },
    {
      name: "LoRa Alliance",
      site_url: "https://lora-alliance.org/",
      feed_url: "https://lora-alliance.org/feed/",
      category: "LoRaWAN & mesh radio",
      format: "rss",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Industry/alliance partnerships and metering tenders, not home how-tos. Deprioritize.",
      newest_item_title: "Robustel and Netmore Form Strategic Technology Partnership to Accelerate Global LoRaWAN\xAE Deployments",
      newest_item_date: "2026-11-11T07:11:31-04:00",
      newest_item_date_ast: "2026-11-11 7:11 AM AST",
      newest_item_date_utc: "2026-11-11T11:11:31+00:00",
      sample_titles: [
        "Robustel and Netmore Form Strategic Technology Partnership to Accelerate Global LoRaWAN\xAE Deployments",
        "Kerlink Brings LR-FHSS to LoRaWAN\xAE Gateways, Expanding Network Capacity for Utilities",
        "ZENNER magazine \u201CSmart and Easy\u201D",
        "LoRaWAN\xAE Smart Metering Reaches Scale as European Tenders Quadruple",
        "Your Strategy. Our Solutions: Zenner at Enlit Europe 2026"
      ],
      http_status: 200,
      notes: "/news/feed/ is the same list. Industry/alliance news, not a how-to blog.",
      cors_browser_fetch: false
    },
    {
      name: "ChirpStack releases",
      site_url: "https://github.com/chirpstack/chirpstack/releases",
      feed_url: "https://github.com/chirpstack/chirpstack/releases.atom",
      category: "LoRaWAN & mesh radio",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Server releases including -test tags. Deprioritize.",
      newest_item_title: "v4.20.1-test.2",
      newest_item_date: "2026-11-04T10:47:18-04:00",
      newest_item_date_ast: "2026-11-04 10:47 AM AST",
      newest_item_date_utc: "2026-11-04T14:47:18+00:00",
      sample_titles: [
        "v4.20.1-test.2",
        "api/go/v4.20.1-test.2",
        "v4.20.1-test.1",
        "api/go/v4.20.1-test.1",
        "v4.20.0"
      ],
      http_status: 200,
      notes: "Official ChirpStack server releases. The chirpstack.io site has no blog RSS. Feed includes test tags; v4.20.0 is in the same feed.",
      cors_browser_fetch: false
    },
    {
      name: "MeshCore releases",
      site_url: "https://github.com/meshcore-dev/MeshCore/releases",
      feed_url: "https://github.com/meshcore-dev/MeshCore/releases.atom",
      category: "LoRaWAN & mesh radio",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Firmware tags. Prefer the new r/meshcore Arctic Shift intake for discussion; keep releases low.",
      newest_item_title: "Companion Firmware v1.18.0",
      newest_item_date: "2026-10-15T06:20:19-04:00",
      newest_item_date_ast: "2026-10-15 6:20 AM AST",
      newest_item_date_utc: "2026-10-15T10:20:19+00:00",
      sample_titles: [
        "Room Server Firmware v1.18.0",
        "Repeater Firmware v1.18.0",
        "Companion Firmware v1.18.0",
        "Room Server Firmware v1.17.1",
        "Repeater Firmware v1.17.1"
      ],
      http_status: 200,
      notes: "Firmware/channel releases for companion, repeater, and room-server. r/meshcore RSS returned 429 and was not reconfirmed.",
      cors_browser_fetch: false
    },
    {
      name: "Meshtastic firmware releases",
      site_url: "https://github.com/meshtastic/firmware/releases",
      feed_url: "https://github.com/meshtastic/firmware/releases.atom",
      category: "LoRaWAN & mesh radio",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Alpha/revoked tags appear often. Official blog is the better reader source. Deprioritize.",
      newest_item_title: "Meshtastic Firmware 2.8.2.4c89b69 Alpha (Revoked)",
      newest_item_date: "2026-11-03T20:10:20-04:00",
      newest_item_date_ast: "2026-11-03 8:10 PM AST",
      newest_item_date_utc: "2026-11-04T00:10:20+00:00",
      sample_titles: [
        "Meshtastic Firmware 2.8.2.d5f1619 Alpha",
        "Meshtastic Firmware 2.8.2.4c89b69 Alpha (Revoked)",
        "Meshtastic Firmware 2.8.1.8e6a88d Alpha",
        "Meshtastic Firmware 2.8.0.47db0e3 Alpha (Revoked)",
        "Meshtastic Firmware 2.8.0.7239fe8 (Revoked)"
      ],
      http_status: 200,
      notes: "Alpha/revoked tags appear in the feed; consider preferring non-revoked titles when rendering.",
      cors_browser_fetch: false
    },
    {
      name: "r/meshtastic",
      site_url: "https://www.reddit.com/r/meshtastic/",
      feed_url: "https://arctic-shift.photon-reddit.com/api/posts/search?subreddit=meshtastic",
      category: "LoRaWAN & mesh radio",
      format: "arctic-shift",
      intake: "arctic-shift",
      status: "replace",
      priority: "normal",
      why: "Replaces reddit.com RSS. Arctic Shift carries it (busy; lots of 'anyone in my city?' posts). min_score 15 after 36h.",
      newest_item_title: null,
      newest_item_date: null,
      newest_item_date_ast: null,
      newest_item_date_utc: null,
      sample_titles: [],
      http_status: 200,
      notes: " Intake is Arctic Shift, not reddit.com RSS. Scores lag ~36 hours, so apply min_score only to posts older than min_score_age_hours; newer posts will otherwise look like score 1. 422 on some param combos: retry with epoch-seconds `after` and limit=25. Construct permalinks from id. Do not request field=permalink (HTTP 400).",
      cors_browser_fetch: false,
      type: "arctic-shift",
      subreddit: "meshtastic",
      arctic: {
        endpoint: "https://arctic-shift.photon-reddit.com/api/posts/search",
        fields: "title,created_utc,score,id,selftext,subreddit",
        after: "168h",
        limit: 60,
        min_score: 15,
        min_score_age_hours: 36,
        link_template: "https://www.reddit.com/r/{subreddit}/comments/{id}/"
      }
    },
    {
      name: "r/meshcore",
      site_url: "https://www.reddit.com/r/meshcore/",
      feed_url: "https://arctic-shift.photon-reddit.com/api/posts/search?subreddit=meshcore",
      category: "LoRaWAN & mesh radio",
      format: "arctic-shift",
      intake: "arctic-shift",
      status: "add",
      priority: "normal",
      why: "Previously dropped because reddit.com RSS 429'd and was not reconfirmed. Arctic Shift carries it (40 posts in 7 days). min_score 10 after 36h.",
      newest_item_title: null,
      newest_item_date: null,
      newest_item_date_ast: null,
      newest_item_date_utc: null,
      sample_titles: [],
      http_status: 200,
      notes: " Intake is Arctic Shift, not reddit.com RSS. Scores lag ~36 hours, so apply min_score only to posts older than min_score_age_hours; newer posts will otherwise look like score 1. 422 on some param combos: retry with epoch-seconds `after` and limit=25. Construct permalinks from id. Do not request field=permalink (HTTP 400).",
      cors_browser_fetch: null,
      type: "arctic-shift",
      subreddit: "meshcore",
      arctic: {
        endpoint: "https://arctic-shift.photon-reddit.com/api/posts/search",
        fields: "title,created_utc,score,id,selftext,subreddit",
        after: "168h",
        limit: 60,
        min_score: 10,
        min_score_age_hours: 36,
        link_template: "https://www.reddit.com/r/{subreddit}/comments/{id}/"
      }
    },
    {
      name: "The Ambient",
      site_url: "https://www.the-ambient.com/",
      feed_url: "https://www.the-ambient.com/feed/",
      category: "Smart home news",
      format: "rss",
      intake: "rss",
      status: "keep",
      priority: "high",
      why: "Already on the page. Adam clicked leak-sensors and Aqara vs Reolink from here. Keep high.",
      newest_item_title: "Eufy TrackLight Cam S1 4K camera tracks intruders with motorised spotlight",
      newest_item_date: "2026-11-13T09:46:58-04:00",
      newest_item_date_ast: "2026-11-13 9:46 AM AST",
      newest_item_date_utc: "2026-11-13T13:46:58+00:00",
      sample_titles: [
        "Eufy TrackLight Cam S1 4K camera tracks intruders with motorised spotlight",
        "Best robot vacuum cleaners to keep your home clean and tidy",
        "Roborock Saros 20 Neo review",
        "Philips Hue Play HDMI Sync Box 4K (2026 model) Review",
        "Wyze Lever Lock brings fingerprint scanning to your door handle"
      ],
      http_status: 200,
      notes: "Consumer smart-home reviews and news.",
      cors_browser_fetch: false
    },
    {
      name: "CNET: Smart Home",
      site_url: "https://www.cnet.com/home/smart-home/",
      feed_url: "https://www.cnet.com/home/smart-home/feed/",
      category: "Smart home news",
      format: "rss",
      intake: "rss",
      status: "keep",
      priority: "normal",
      why: "Section feed of reviews and how-tos (Govee lights, HomeView). Keep.",
      newest_item_title: "Looking for Permanent Outdoor Lights Instead of Old Holiday Bulbs? I Installed Govee\u2019s Alternative",
      newest_item_date: "2026-11-14T07:00:00-04:00",
      newest_item_date_ast: "2026-11-14 7:00 AM AST",
      newest_item_date_utc: "2026-11-14T11:00:00+00:00",
      sample_titles: [
        "Looking for Permanent Outdoor Lights Instead of Old Holiday Bulbs? I Installed Govee\u2019s Alternative",
        "Litter Robot\u2019s Early Black Friday Deals Knock Up to a Fresh $150 Off",
        "Save on Apple\u2019s Latest Smart Home Devices With Deals on HomeView, HomePod Mini 2 and More",
        "Apple HomeView Review: Lovely Display, Won\u2019t Fix Your Jumbled Smart Home",
        "Amazon\u2019s Early Black Friday Alexa Upgrade Deal Can Get You 50% Off New Devices"
      ],
      http_status: 200,
      notes: "https://www.cnet.com/rss/smart-home/ is the same list as Atom. Skip /rss/all/.",
      cors_browser_fetch: false
    },
    {
      name: "The Verge: Smart Home",
      site_url: "https://www.theverge.com/smart-home",
      feed_url: "https://www.theverge.com/rss/smart-home/index.xml",
      category: "Smart home news",
      format: "atom",
      intake: "rss",
      status: "keep",
      priority: "normal",
      why: "Section feed, not the site firehose. Mixed launch news and hands-on (AUX-2, HomeView). Keep.",
      newest_item_title: "Apple announces release dates for the first Apple Home Collection smart devices",
      newest_item_date: "2026-11-16T14:17:21-04:00",
      newest_item_date_ast: "2026-11-16 2:17 PM AST",
      newest_item_date_utc: "2026-11-16T18:17:21+00:00",
      sample_titles: [
        "Apple announces release dates for the first Apple Home Collection smart devices",
        "Google Wallet can finally unlock doors with digital home keys",
        "Ring confirms its camera drone won\u2019t have manual controls after crashing on CBS News",
        "Hands on with Home Assistant\u2019s new \u2018smart home multi-tool\u2019",
        "Amazon turned its Alexa robot into a Ring security patrol bot"
      ],
      http_status: 200,
      notes: "Use the section feed, not the site-wide /rss/index.xml.",
      cors_browser_fetch: false
    },
    {
      name: "9to5Mac: HomeKit",
      site_url: "https://9to5mac.com/guides/homekit/",
      feed_url: "https://9to5mac.com/guides/homekit/feed/",
      category: "Smart home news",
      format: "rss",
      intake: "rss",
      status: "keep",
      priority: "normal",
      why: "Apple Home / HomeKit, relevant to Matter/Thread homes. Keep.",
      newest_item_title: "HomeView could double as a HomeKit security camera, shows code",
      newest_item_date: "2026-11-02T07:54:42-04:00",
      newest_item_date_ast: "2026-11-02 7:54 AM AST",
      newest_item_date_utc: "2026-11-02T11:54:42+00:00",
      sample_titles: [
        "HomeView could double as a HomeKit security camera, shows code",
        "Why the Apple Home Collection will accelerate smart home adoption",
        "Report: Apple \u2018HomeView\u2019 smart home hub will ship in November, come in four colors, A18 chip",
        "Apple\u2019s new \u2018second-party\u2019 HomeKit products will have this exclusive iPhone feature",
        "Apple Home adds two powerful new features in iOS 27"
      ],
      http_status: 200,
      notes: "Apple Home / HomeKit, relevant to Matter/Thread homes. Skip the main 9to5Mac feed.",
      cors_browser_fetch: false
    },
    {
      name: "Android Authority: Smart Home",
      site_url: "https://www.androidauthority.com/tag/smart-home/",
      feed_url: "https://www.androidauthority.com/tag/smart-home/feed/",
      category: "Smart home news",
      format: "rss",
      intake: "rss",
      status: "keep",
      priority: "normal",
      why: "Often deal-heavy, but some practical Google Home / HA hardware coverage. Keep, expect deals.",
      newest_item_title: "Save 30% on a four-pack of Kasa Smart Plug Ultra Minis",
      newest_item_date: "2026-11-13T14:11:55-04:00",
      newest_item_date_ast: "2026-11-13 2:11 PM AST",
      newest_item_date_utc: "2026-11-13T18:11:55+00:00",
      sample_titles: [
        "Save 30% on a four-pack of Kasa Smart Plug Ultra Minis",
        "Google Home gets more reliable Gemini commands, faster timers, and Nest camera fixes",
        "Home Assistant Connect AUX-2 gives your old speakers and TVs a second life for $69",
        "Blink Mini Pan-Tilt 2K+ falls to $19.99 in first real discount",
        "Amazon slashes Blink Mini 2K+ price to $15.99 for 60% off"
      ],
      http_status: 200,
      notes: "Often deal-heavy. CORS allows *. Skip the untagged site feed.",
      cors_browser_fetch: true
    },
    {
      name: "How-To Geek: Smart Home",
      site_url: "https://www.howtogeek.com/category/smart-home/",
      feed_url: "https://www.howtogeek.com/feed/category/smart-home/",
      category: "Smart home news",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "The feed Adam's picks already came from. Category-scoped (not the site firehose). Recent titles: HA automations, scraping sites with HA, gadgets you can drop after moving to HA.",
      newest_item_title: "My smart home started swearing at me and I couldn\u2019t be more delighted",
      newest_item_date: "2026-11-16T11:00:15-04:00",
      newest_item_date_ast: "2026-11-16 11:00 AM AST",
      newest_item_date_utc: "2026-11-16T15:00:15+00:00",
      sample_titles: [
        "My smart home started swearing at me and I couldn\u2019t be more delighted",
        "I used AI to develop the perfect smart home automation routines for my house",
        "5 websites I scrape with Home Assistant (and what I do with the data)",
        "5 smart home gadgets I no longer need thanks to Home Assistant",
        "Save 33% on the newly released Ember Mug 3 and stop drinking lukewarm coffee"
      ],
      http_status: 200,
      notes: "Use /feed/category/smart-home/, not https://www.howtogeek.com/feed/ (too broad: Kindle, Netflix, SSDs).",
      cors_browser_fetch: null
    },
    {
      name: "Android Police: Smart Home",
      site_url: "https://www.androidpolice.com/smart-home/",
      feed_url: "https://www.androidpolice.com/feed/smart-home/",
      category: "Smart home news",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "Same outlet as the Thread move piece Adam clicked. Category-scoped. Mix of how-tos (a Wi-Fi setting that fixed Google Home presence) and some deals.",
      newest_item_title: "Gemini for Home update makes your smart display a lot more useful",
      newest_item_date: "2026-11-12T05:13:02-04:00",
      newest_item_date_ast: "2026-11-12 5:13 AM AST",
      newest_item_date_utc: "2026-11-12T09:13:02+00:00",
      sample_titles: [
        "Gemini for Home update makes your smart display a lot more useful",
        "Google Wallet can now hold the keys to your home",
        "I bought a $50 Google TV box at Walmart; it puts Google's streamer to shame",
        "Take 78% off the Blink Outdoor XR+ and Battery Doorbell 2K",
        "This one Wi-Fi setting fixed all my problems with Google Home's presence automations"
      ],
      http_status: 200,
      notes: "Correct path is /feed/smart-home/ (not /smart-home/feed/). Tag feeds for Matter and Home Assistant 404.",
      cors_browser_fetch: null
    },
    {
      name: "XDA: Smart Home",
      site_url: "https://www.xda-developers.com/smart-home/",
      feed_url: "https://www.xda-developers.com/feed/smart-home/",
      category: "Smart home news",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "HA-first practical pieces (Echo as HA voice hardware, moving off Gemini, cheap automations). Strong complement to the Matter tag feed.",
      newest_item_title: "Amazon\u2019s Echo is the best Home Assistant voice hardware you can buy, as long as you never use Alexa again",
      newest_item_date: "2026-11-16T12:01:22-04:00",
      newest_item_date_ast: "2026-11-16 12:01 PM AST",
      newest_item_date_utc: "2026-11-16T16:01:22+00:00",
      sample_titles: [
        "Amazon\u2019s Echo is the best Home Assistant voice hardware you can buy, as long as you never use Alexa again",
        "Home Assistant MCP can screenshot dashboards now, so I let AI fix my setup",
        "Gemini made my Google Home worse at the basics, so I moved my voice control to Home Assistant",
        "My favorite smart home addition cost me less than $1 and took 60 seconds to set up",
        "The EcoFlow DELTA 3 Max powers all your devices and is currently 33% off"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: null
    },
    {
      name: "MakeUseOf: smart-home tag",
      site_url: "https://www.makeuseof.com/tag/smart-home/",
      feed_url: "https://www.makeuseof.com/feed/tag/smart-home/",
      category: "Smart home news",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "Practical, seasonal smart-home how-tos (gadgets that fail in a freeze, not having to pick Amazon vs Google). Prefer this over /feed/category/home/, which is furnace filters, extension cords and Ryobi fans.",
      newest_item_title: "4 smart home gadgets that quietly stop working once it drops below freezing",
      newest_item_date: "2026-11-15T17:00:17-04:00",
      newest_item_date_ast: "2026-11-15 5:00 PM AST",
      newest_item_date_utc: "2026-11-15T21:00:17+00:00",
      sample_titles: [
        "4 smart home gadgets that quietly stop working once it drops below freezing",
        "I built the ultimate smart home controller and even the giants don\u2019t come close",
        "I\u2019ve worked in HVAC for 12 years, and turning the heat down at night only saves money in one kind of house",
        "My winter static shocks, dry sinuses and creaky floors had the same cause, and a $10 gadget proved it",
        "Your smart home doesn't have to choose between Amazon and Google anymore"
      ],
      http_status: 200,
      notes: "No /feed/tag/home-assistant/ (404). Do not use the Home category feed.",
      cors_browser_fetch: null
    },
    {
      name: "Tom's Guide: Smart Home",
      site_url: "https://www.tomsguide.com/home/smart-home",
      feed_url: "https://www.tomsguide.com/feeds/tag/smart-home",
      category: "Smart home news",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "Buying guides and security how-tos (what to look for in a home camera, holiday package/camera setups). Matches the camera interest from his Ambient clicks.",
      newest_item_title: "Five essential steps to protect your holiday packages from porch pirates",
      newest_item_date: "2026-11-16T17:00:00-04:00",
      newest_item_date_ast: "2026-11-16 5:00 PM AST",
      newest_item_date_utc: "2026-11-16T21:00:00+00:00",
      sample_titles: [
        "Five essential steps to protect your holiday packages from porch pirates",
        "How to safeguard your property during the darker winter months",
        "The five things to look for when buying a home security camera",
        "Best smart home gifts for 2026:Editor-approved picks for everyone on your list",
        "7 smart home devices you need to keep your home safe during the holidays"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: null
    },
    {
      name: "TechRadar: Smart Home",
      site_url: "https://www.techradar.com/home/smart-home",
      feed_url: "https://www.techradar.com/feeds/tag/smart-home",
      category: "Smart home news",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Category-scoped. Current mix is HomeView reviews and doorbell deals. Relevant, slightly more launch/deal than How-To Geek.",
      newest_item_title: "Save up to 67% off subscription-free video doorbells with these early Black Friday deals",
      newest_item_date: "2026-11-16T13:49:37-04:00",
      newest_item_date_ast: "2026-11-16 1:49 PM AST",
      newest_item_date_utc: "2026-11-16T17:49:37+00:00",
      sample_titles: [
        "Save up to 67% off subscription-free video doorbells with these early Black Friday deals",
        "Don\u2019t buy the Apple HomeView expecting a tablet \u2014 it\u2019s a completely different beast",
        "\u2018The vault for which no one has a key\u2019 \u2014 Apple reveals the engineering secrets behind HomeView",
        "After 8 days with Apple\u2019s first smart display, I\u2019m convinced HomeView was worth the wait",
        "UK smart meter replacement cost could reach \xA34 billion due to network upgrades"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: null
    },
    {
      name: "Home Automation Weekly",
      site_url: "https://homeautomationweekly.com/",
      feed_url: "https://homeautomationweekly.com/feed.xml",
      category: "Smart home news",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "A short weekly brief in plain language (old Echo Dot as a local voice assistant, AT&T/Gemini camera plans, OHF policy). Close to a curated digest.",
      newest_item_title: "Sonos 27voice Early Access: What It Does and Why It Gets Along With Alexa",
      newest_item_date: "2026-11-16T01:00:00-04:00",
      newest_item_date_ast: "2026-11-16 1:00 AM AST",
      newest_item_date_utc: "2026-11-16T05:00:00+00:00",
      sample_titles: [
        "Sonos 27voice Early Access: What It Does and Why It Gets Along With Alexa",
        "AT&T Connected Life Adds Gemini Camera Search. Here's What the $29.99 Plan Gets You",
        "Dash Is a Build-Your-Own Nest Hub on Gemini Live. Here's the Cost and Where Your Audio Goes",
        "Your Old Google Home Mini Could Be a Local Voice Assistant. So Could That Echo Dot",
        "The Open Home Foundation Wants a Legal Right to Choice in Your Smart Home"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: null
    },
    {
      name: "Smart Home Perfected",
      site_url: "https://www.smarthomeperfected.com/",
      feed_url: "https://www.smarthomeperfected.com/feed/",
      category: "Smart home news",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Practical home how-tos and deal checks (fake Black Friday discounts, travel-router comparison, garage-door codes). Broader than smart home alone, but the how-to voice fits.",
      newest_item_title: "Black Friday Fake Discounts 2026: 9 of 28 Deals Checked",
      newest_item_date: "2026-11-16T20:25:46-04:00",
      newest_item_date_ast: "2026-11-16 8:25 PM AST",
      newest_item_date_utc: "2026-11-17T00:25:46+00:00",
      sample_titles: [
        "Black Friday Fake Discounts 2026: 9 of 28 Deals Checked",
        "Best Dehumidifier With Pump: 4 Units on Energy Star Data",
        "Genie Garage Door Opener Troubleshooting: Codes and Fixes",
        "Best Travel Router: 4 Picks Compared on VPN, Ports and Power",
        "DIRECTV Remote Not Working? Fixes by Remote Model"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: null
    },
    {
      name: "YouTube: Smart Home Solver",
      site_url: "https://www.youtube.com/@SmartHomeSolver",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCwOBG77Tm8cE24FPxHb_abw",
      category: "Smart home news",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "Accessible reviews and comparisons (HomeView vs a Home Assistant dashboard, e-ink dashboards, local AI boxes).",
      newest_item_title: "How I put my Smart Home Dashboard on E-ink!",
      newest_item_date: "2026-11-14T12:02:15-04:00",
      newest_item_date_ast: "2026-11-14 12:02 PM AST",
      newest_item_date_utc: "2026-11-14T16:02:15+00:00",
      sample_titles: [
        "How I put my Smart Home Dashboard on E-ink!",
        "Apple HomeView vs My Home Assistant Dashboard!",
        "AI in Home Assistant: Genius or Dangerous?",
        "My local AI Box! UGREEN HomeAgent \u{1F916}",
        "This Wii Controller is a VERY Good Smart Home Remote"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: null,
      medium: "youtube"
    },
    {
      name: "YouTube: Automate Your Life",
      site_url: "https://www.youtube.com/@AutomateYourLife",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCtRSKEipM17PF7n0mi66btQ",
      category: "Smart home news",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "Buying-guide voice: presence-sensor comparisons, '9 gadgets worth buying and 1 to skip', best Matter devices.",
      newest_item_title: "Smart Christmas Lighting Ideas That Actually Look Classy (2026)",
      newest_item_date: "2026-11-14T11:00:07-04:00",
      newest_item_date_ast: "2026-11-14 11:00 AM AST",
      newest_item_date_utc: "2026-11-14T15:00:07+00:00",
      sample_titles: [
        "Smart Christmas Lighting Ideas That Actually Look Classy (2026)",
        "The Ultimate Presence Sensor Comparison - Aqara FP400 vs Shelly Presence Gen4",
        "9 New Smart Home Gadgets Worth Buying (And 1 to Skip)",
        "The Best Smart Home Prime Day Deals!",
        "The Best Matter Smart Home Devices in 2026!"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: null,
      medium: "youtube"
    },
    {
      name: "YouTube: Paul Hibbert",
      site_url: "https://www.youtube.com/@PaulHibbert",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCYLnawaM-36HncBBUeWrlGA",
      category: "Smart home news",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "High-volume reviewer. Titles are clicky ('Hack ANYTHING') but the channel is mainstream smart-home reviews, including ready-built HA boxes.",
      newest_item_title: "Hack ANYTHING",
      newest_item_date: "2026-11-14T06:00:24-04:00",
      newest_item_date_ast: "2026-11-14 6:00 AM AST",
      newest_item_date_utc: "2026-11-14T10:00:24+00:00",
      sample_titles: [
        "Hack ANYTHING",
        "I Hacked My Solar using AI... This Is Officially Nuts",
        "How is it Even Doing That?!",
        "Ready Built Home Assistant with 'ChatGPT' built in!!",
        "They Actually Did It... This is NOT what you think!"
      ],
      http_status: 200,
      notes: "Clicky titles; content is consumer reviews, not PCB hacks.",
      cors_browser_fetch: null,
      medium: "youtube"
    },
    {
      name: "r/homeautomation",
      site_url: "https://www.reddit.com/r/homeautomation/",
      feed_url: "https://arctic-shift.photon-reddit.com/api/posts/search?subreddit=homeautomation",
      category: "Smart home news",
      format: "arctic-shift",
      intake: "arctic-shift",
      status: "add",
      priority: "normal",
      why: "Arctic Shift carries it. Broader than r/homeassistant (Shelly, garage doors, thermostats) without the r/smarthome spam. Overlaps other subs; min_score 10 after 36h.",
      newest_item_title: null,
      newest_item_date: null,
      newest_item_date_ast: null,
      newest_item_date_utc: null,
      sample_titles: [],
      http_status: 200,
      notes: " Intake is Arctic Shift, not reddit.com RSS. Scores lag ~36 hours, so apply min_score only to posts older than min_score_age_hours; newer posts will otherwise look like score 1. 422 on some param combos: retry with epoch-seconds `after` and limit=25. Construct permalinks from id. Do not request field=permalink (HTTP 400).",
      cors_browser_fetch: null,
      type: "arctic-shift",
      subreddit: "homeautomation",
      arctic: {
        endpoint: "https://arctic-shift.photon-reddit.com/api/posts/search",
        fields: "title,created_utc,score,id,selftext,subreddit",
        after: "168h",
        limit: 60,
        min_score: 10,
        min_score_age_hours: 36,
        link_template: "https://www.reddit.com/r/{subreddit}/comments/{id}/"
      }
    }
  ]
};

// functions/feed-topics.js
var SOURCE_DEFAULTS = {
  "Home Assistant": "home-assistant",
  "Matter & Thread": "matter-thread",
  "OpenWrt & networking": "networking",
  "ESPHome & DIY": "diy",
  "LoRaWAN & mesh radio": "diy",
  "Smart home news": "buying"
};
var TOPIC_RULES = [
  {
    id: "buying",
    keywords: [
      "buying guide",
      "buyer's guide",
      "best ",
      " review",
      "reviewed",
      " deals",
      " deal ",
      " vs ",
      " vs. ",
      "compared",
      "worth buying",
      "should you buy"
    ]
  },
  {
    id: "cameras",
    keywords: [
      "frigate",
      " nvr",
      "camera",
      "doorbell",
      "video doorbell",
      "smart lock",
      " door lock",
      "leak sensor",
      "water leak",
      " alarm",
      "security camera"
    ]
  },
  {
    id: "energy",
    keywords: [
      "smart plug",
      "energy monitor",
      "energy monitoring",
      "power meter",
      " ups",
      "backup power",
      "solar",
      "battery",
      "batteries",
      "home battery"
    ]
  },
  {
    id: "matter-thread",
    keywords: ["matter", "thread", "border router", "thread border"]
  },
  {
    id: "networking",
    keywords: [
      "openwrt",
      "wi-fi",
      "wifi",
      "wi fi",
      "mesh wi",
      "vlan",
      "iot network",
      "failover",
      "access point",
      "travel router"
    ]
  },
  {
    id: "diy",
    keywords: [
      "esphome",
      "esp32",
      "esp8266",
      "tasmota",
      "lorawan",
      "lora ",
      "meshtastic",
      "meshcore",
      "sensor"
    ]
  },
  {
    id: "home-assistant",
    keywords: [
      "home assistant",
      "home-assistant",
      " hass",
      "automation",
      "dashboard",
      "integration",
      "nabu casa",
      "blueprint"
    ]
  }
];
function isCommunityItem(item, feed) {
  const intake = feed && (feed.intake || feed.type || feed.format) || item && item.intake || "";
  if (intake === "arctic-shift") return true;
  const url = String(item && item.url || feed && feed.feed_url || "");
  return /reddit\.com\/r\//i.test(url) || /arctic-shift\.photon-reddit\.com/i.test(url);
}
function classifyItem(item, feed) {
  if (isCommunityItem(item, feed)) return "community";
  const text = (" " + String(item && item.title || "") + " " + String(item && item.excerpt || "") + " ").toLowerCase().replace(/\s+/g, " ");
  for (const rule of TOPIC_RULES) {
    if (rule.keywords.some((word) => text.includes(word))) return rule.id;
  }
  const category = feed && feed.category || item && item.category || "";
  return SOURCE_DEFAULTS[category] || "buying";
}

// functions/_feeds.js
var USER_AGENT = "HANewsBot/1.0 (+https://hanews.org/feeds)";
var FRESH_MS = 60 * 60 * 1e3;
var MAX_BYTES = 8e5;
var PARSE_ITEMS = 16;
var KEEP_ITEMS = 12;
var ARCTIC_ENDPOINT = "https://arctic-shift.photon-reddit.com/api/posts/search";
var ARCTIC_FIELDS = "title,created_utc,score,id,selftext,subreddit";
var ARCTIC_WINDOW_HOURS = 168;
var ARCTIC_LIMIT = 60;
var ARCTIC_RETRY_LIMIT = 25;
var FRESH_SCORE_CAP = 4;
var HOST_LIMIT = {
  "www.reddit.com": 1,
  "reddit.com": 1,
  "forum.openwrt.org": 1,
  "arctic-shift.photon-reddit.com": 1
};
function isArcticShift(feed) {
  const kind = String(feed && (feed.intake || feed.type || feed.format) || "");
  return kind === "arctic-shift";
}
function arcticSubreddit(feed) {
  if (!feed) return "";
  const direct = feed.subreddit || feed.arctic && feed.arctic.subreddit || "";
  if (/^[A-Za-z0-9_]{2,30}$/.test(direct)) return direct;
  try {
    const sub = new URL(feed.feed_url).searchParams.get("subreddit") || "";
    if (/^[A-Za-z0-9_]{2,30}$/.test(sub)) return sub;
  } catch (err) {
  }
  return "";
}
function activeFeeds(catalog) {
  const list = catalog && Array.isArray(catalog.feeds) ? catalog.feeds : [];
  return list.filter((feed) => {
    if (!feed || !feed.name || !feed.category) return false;
    if (feed.status === "dropped") return false;
    if (isArcticShift(feed)) return !!arcticSubreddit(feed);
    if (!feed.feed_url) return false;
    return /^https?:\/\//i.test(String(feed.feed_url));
  });
}
function aggregateFreshForMs(feeds) {
  const blocked = (feeds || []).some(
    (feed) => feed && feed.intake === "arctic-shift" && !feed.ok && feed.error === "HTTP 429"
  );
  return blocked ? 90 * 1e3 : FRESH_MS;
}
function mergeResults(previous, current) {
  const prevBy = /* @__PURE__ */ new Map();
  for (const feed of previous && previous.feeds || []) {
    prevBy.set(feed.feed_url, feed);
  }
  return current.map((feed) => {
    if (feed.ok) return { ...feed, retained: false, lastOkAt: feed.fetchedAt };
    const prev = prevBy.get(feed.feed_url);
    if (prev && prev.items && prev.items.length && (prev.ok || prev.lastOkAt)) {
      return {
        ...feed,
        items: prev.items,
        lastOkAt: prev.lastOkAt || prev.fetchedAt,
        retained: true
      };
    }
    return { ...feed, items: [], retained: false, lastOkAt: null };
  });
}
async function refreshFeeds(feeds, opts = {}) {
  const concurrency = opts.concurrency || 12;
  const indexed = (feeds || []).map((feed, index) => ({ feed, index }));
  const arctic = indexed.filter((row) => isArcticShift(row.feed));
  const rest = indexed.filter((row) => !isArcticShift(row.feed));
  const arcticConcurrency = Math.min(opts.arcticConcurrency || 1, concurrency);
  const out = new Array(indexed.length);
  const [arcticRows, restRows] = await Promise.all([
    runPool(arctic, arcticConcurrency, opts),
    runPool(rest, concurrency, opts)
  ]);
  for (const row of arcticRows.concat(restRows)) out[row.index] = row.result;
  return out;
}
async function runPool(rows, concurrency, opts) {
  const gates = /* @__PURE__ */ new Map();
  async function withHost(host, fn) {
    const limit = HOST_LIMIT[host] || concurrency;
    if (!gates.has(host)) gates.set(host, { active: 0, queue: [] });
    const gate = gates.get(host);
    if (gate.active >= limit) {
      await new Promise((resolve) => gate.queue.push(resolve));
    }
    gate.active += 1;
    try {
      const result = await fn();
      if (result && result.error === "HTTP 429" && isRedditHost(host) && opts.staggerMs !== 0) {
        await sleep(1500);
      }
      return result;
    } finally {
      if (HOST_LIMIT[host] && opts.staggerMs !== 0) {
        let pause = opts.staggerMs;
        if (pause == null) {
          if (isRedditHost(host)) pause = 1200;
          else if (host === "forum.openwrt.org") pause = 250;
          else if (host === "arctic-shift.photon-reddit.com") pause = 700;
          else pause = 0;
        }
        await sleep(pause);
      }
      gate.active -= 1;
      const next = gate.queue.shift();
      if (next) next();
    }
  }
  const results = await mapLimit(rows, concurrency, (row) => {
    let host = "";
    try {
      host = new URL(requestUrlFor(row.feed)).host;
    } catch (err) {
      host = "";
    }
    return withHost(host, async () => ({
      index: row.index,
      result: await fetchOne(row.feed, opts)
    }));
  });
  return results;
}
function requestUrlFor(feed) {
  if (isArcticShift(feed)) return arcticEndpoint(feed);
  return feed.feed_url || "";
}
async function fetchOne(feed, opts = {}) {
  const fetchedAt = (/* @__PURE__ */ new Date()).toISOString();
  const base = {
    name: feed.name,
    site_url: feed.site_url || "",
    feed_url: feed.feed_url || "",
    category: feed.category,
    priority: feed.priority || "normal",
    status: feed.status || "",
    intake: isArcticShift(feed) ? "arctic-shift" : "rss",
    subreddit: arcticSubreddit(feed),
    ok: false,
    error: null,
    fetchedAt,
    lastOkAt: null,
    retained: false,
    items: []
  };
  if (isArcticShift(feed)) return fetchArctic(feed, base, opts);
  if (isReddit(feed.feed_url)) return { ...base, error: "reddit rss disabled" };
  return fetchRss(feed, base, opts);
}
async function fetchRss(feed, base, opts) {
  const fetchImpl = opts.fetch || fetch;
  const timeoutMs = opts.timeoutMs || 8e3;
  const attempts = 2;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      const res = await fetchImpl(feed.feed_url, {
        method: "GET",
        redirect: "follow",
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.8"
        },
        signal: AbortSignal.timeout(timeoutMs)
      });
      if (res.status === 429 && attempt < attempts - 1) {
        await cancelBody(res);
        const delay = opts.retryDelayMs == null ? 600 : opts.retryDelayMs;
        await sleep(delay);
        continue;
      }
      if (!res.ok) {
        await cancelBody(res);
        return { ...base, error: "HTTP " + res.status };
      }
      const xml = await readText(res, MAX_BYTES);
      const parsed = parseFeed(xml, feed.feed_url);
      if (!parsed.ok) return { ...base, error: parsed.error || "not a feed" };
      return {
        ...base,
        ok: true,
        error: null,
        lastOkAt: base.fetchedAt,
        items: parsed.items
      };
    } catch (err) {
      return { ...base, error: fetchError(err) };
    }
  }
  return { ...base, error: "HTTP 429" };
}
async function fetchArctic(feed, base, opts) {
  const fetchImpl = opts.fetch || fetch;
  const timeoutMs = opts.timeoutMs || 8e3;
  const sub = arcticSubreddit(feed);
  if (!sub) return { ...base, error: "missing subreddit" };
  const nowSec = opts.nowSec || Math.floor(Date.now() / 1e3);
  let limit = Number(feed.arctic && feed.arctic.limit) || ARCTIC_LIMIT;
  let narrowed = false;
  let rateRetries = 0;
  const maxRateRetries = opts.rateRetries == null ? 1 : opts.rateRetries;
  for (let attempt = 0; attempt < 5; attempt++) {
    const url = arcticSearchUrl(feed, limit, nowSec);
    if (/[?&]fields=[^&]*permalink/i.test(url) || /[?&]permalink=/i.test(url)) {
      return { ...base, error: "bad arctic query" };
    }
    try {
      const res = await fetchImpl(url, {
        method: "GET",
        redirect: "follow",
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "application/json"
        },
        signal: AbortSignal.timeout(timeoutMs)
      });
      if (res.status === 422 && !narrowed) {
        await cancelBody(res);
        limit = ARCTIC_RETRY_LIMIT;
        narrowed = true;
        continue;
      }
      if (res.status === 429 && rateRetries < maxRateRetries) {
        await cancelBody(res);
        rateRetries += 1;
        const delay = opts.retryDelayMs == null ? 1500 : opts.retryDelayMs;
        await sleep(delay);
        continue;
      }
      if (!res.ok) {
        await cancelBody(res);
        return { ...base, error: "HTTP " + res.status };
      }
      const text = await readText(res, MAX_BYTES);
      const parsed = parseArctic(text, feed, nowSec);
      if (!parsed.ok) return { ...base, error: parsed.error || "not a feed" };
      return {
        ...base,
        ok: true,
        error: null,
        lastOkAt: base.fetchedAt,
        items: parsed.items
      };
    } catch (err) {
      return { ...base, error: fetchError(err) };
    }
  }
  return { ...base, error: "HTTP 422" };
}
function fetchError(err) {
  const name = err && err.name ? err.name : "";
  const message = String(err && err.message || err || "");
  if (name === "TimeoutError" || name === "AbortError" || /timeout/i.test(message)) return "timeout";
  return "network error";
}
function arcticEndpoint(feed) {
  const raw = feed.arctic && feed.arctic.endpoint || ARCTIC_ENDPOINT;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return ARCTIC_ENDPOINT;
    return url.origin + url.pathname;
  } catch (err) {
    return ARCTIC_ENDPOINT;
  }
}
function arcticFields(feed) {
  const raw = feed.arctic && feed.arctic.fields || ARCTIC_FIELDS;
  const allowed = new Set(ARCTIC_FIELDS.split(","));
  const picked = String(raw).split(",").map((part) => part.trim().toLowerCase()).filter((part) => part && part !== "permalink" && allowed.has(part));
  return picked.length ? picked.join(",") : ARCTIC_FIELDS;
}
function arcticWindowHours(feed) {
  const raw = feed.arctic && feed.arctic.after;
  if (raw == null || raw === "") return ARCTIC_WINDOW_HOURS;
  const text = String(raw).trim();
  const hours = text.match(/^(\d+)\s*h$/i);
  if (hours) return Number(hours[1]);
  const asNumber = Number(text);
  if (Number.isFinite(asNumber) && asNumber > 0 && asNumber < 24 * 60) return asNumber;
  return ARCTIC_WINDOW_HOURS;
}
function arcticSearchUrl(feed, limit, nowSec) {
  const after = nowSec - arcticWindowHours(feed) * 3600;
  const url = new URL(arcticEndpoint(feed));
  url.searchParams.set("subreddit", arcticSubreddit(feed));
  url.searchParams.set("after", String(after));
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("fields", arcticFields(feed));
  return url.href;
}
function parseArctic(jsonText, feed, nowSec) {
  let body;
  try {
    body = JSON.parse(String(jsonText || ""));
  } catch (err) {
    return { ok: false, error: "not a feed", items: [] };
  }
  const rows = Array.isArray(body) ? body : body && Array.isArray(body.data) ? body.data : null;
  if (!rows) return { ok: false, error: "not a feed", items: [] };
  const minScore = feed.arctic && feed.arctic.min_score != null && feed.arctic.min_score !== "" ? Number(feed.arctic.min_score) : 0;
  const ageHours = feed.arctic && feed.arctic.min_score_age_hours != null ? Number(feed.arctic.min_score_age_hours) : 36;
  const ageSec = (Number.isFinite(ageHours) ? ageHours : 36) * 3600;
  const floor = Number.isFinite(minScore) ? minScore : 0;
  const subFallback = arcticSubreddit(feed);
  const scored = [];
  const fresh = [];
  const seen = /* @__PURE__ */ new Set();
  for (const row of rows) {
    if (!row || typeof row !== "object") continue;
    const id = String(row.id || "").trim();
    if (!/^[a-z0-9]+$/i.test(id) || seen.has(id)) continue;
    const title = cleanText(row.title || "");
    if (!title || title === "[deleted]" || title === "[removed]") continue;
    const created = Number(row.created_utc);
    const hasDate = Number.isFinite(created);
    const age = hasDate ? nowSec - created : Infinity;
    const scoreNum = Number(row.score);
    const score = Number.isFinite(scoreNum) ? scoreNum : 0;
    const young = hasDate && age < ageSec;
    const passes = score >= floor;
    if (!passes && !young) continue;
    const fromPost = String(row.subreddit || "");
    const sub = /^[A-Za-z0-9_]{2,30}$/.test(fromPost) ? fromPost : subFallback;
    if (!sub) continue;
    seen.add(id);
    const item = {
      title: title.length > 240 ? clip(title, 240) : title,
      url: "https://www.reddit.com/r/" + sub + "/comments/" + id + "/",
      date: hasDate ? new Date(created * 1e3).toISOString() : null,
      excerpt: excerptFromSelftext(row.selftext)
    };
    if (passes) scored.push(item);
    else fresh.push(item);
  }
  scored.sort(compareItems);
  fresh.sort(compareItems);
  const items = scored.concat(fresh.slice(0, FRESH_SCORE_CAP)).sort(compareItems).slice(0, KEEP_ITEMS);
  return { ok: true, error: null, items };
}
function excerptFromSelftext(raw) {
  const plain = tidyExcerpt(cleanText(String(raw || "")).slice(0, 8e3));
  if (plain.length < 20) return "";
  return clip(plain, 300);
}
function parseFeed(xml, base) {
  const text = String(xml || "").replace(/^\uFEFF/, "");
  if (!isFeedDocument(text)) return { ok: false, error: "not a feed", items: [] };
  const entries = extractBlocks(text, "entry");
  const blocks = entries.length ? entries : extractBlocks(text, "item");
  const items = [];
  const seen = /* @__PURE__ */ new Set();
  for (const block of blocks) {
    const item = parseItem(block, base);
    if (!item || seen.has(item.url)) continue;
    seen.add(item.url);
    items.push(item);
    if (items.length >= PARSE_ITEMS) break;
  }
  items.sort(compareItems);
  return { ok: true, error: null, items: items.slice(0, KEEP_ITEMS) };
}
function parseItem(block, base) {
  const titleEl = walkElements(block, "title", 1)[0];
  const plainTitle = toPlain(titleEl ? titleEl.text : "");
  if (!plainTitle) return null;
  const url = pickLink(block, base);
  if (!url) return null;
  const item = {
    title: plainTitle.length > 240 ? clip(plainTitle, 240) : plainTitle,
    url,
    date: parseDate(block),
    excerpt: excerptFrom(block)
  };
  const image = imageFrom(block, url);
  if (image) item.image = image;
  return item;
}
function imageFrom(block, itemUrl) {
  const candidates = [];
  for (const name of ["thumbnail", "content"]) {
    for (const el of walkElements(block, name, 6)) {
      const href = attr(el.attrs, "url") || attr(el.attrs, "href");
      const type = (attr(el.attrs, "type") || attr(el.attrs, "medium") || "").toLowerCase();
      if (href && (!type || type.includes("image") || /\.(jpe?g|png|webp|gif)(\?|$)/i.test(href))) {
        candidates.push(href);
      }
    }
  }
  for (const el of walkElements(block, "enclosure", 4)) {
    const href = attr(el.attrs, "url");
    const type = (attr(el.attrs, "type") || "").toLowerCase();
    if (href && (!type || type.startsWith("image/"))) candidates.push(href);
  }
  const html = String(block || "");
  const img = html.match(/<img\b[^>]*\bsrc\s*=\s*("([^"]+)"|'([^']+)')/i);
  if (img) candidates.push(img[2] || img[3] || "");
  for (const raw of candidates) {
    const url = safeImageUrl(raw, itemUrl);
    if (url) return url;
  }
  return youtubeThumb(itemUrl);
}
function youtubeThumb(url) {
  try {
    const parsed = new URL(url);
    let id = "";
    if (parsed.hostname === "youtu.be") id = parsed.pathname.slice(1);
    else if (parsed.hostname === "youtube.com" || parsed.hostname.endsWith(".youtube.com")) {
      id = parsed.searchParams.get("v") || "";
      const embed = parsed.pathname.match(/\/(?:embed|shorts)\/([\w-]{11})/);
      if (!id && embed) id = embed[1];
    }
    if (/^[\w-]{11}$/.test(id)) return "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg";
  } catch (err) {
    return "";
  }
  return "";
}
function safeImageUrl(value, base) {
  const url = safeUrl(value, base);
  if (!url || !/^https:\/\//i.test(url)) return "";
  if (/\.(svg|mp4|webm|m3u8)(\?|$)/i.test(url)) return "";
  return url;
}
function pickLink(block, base) {
  const links = walkElements(block, "link", 12);
  let best = "";
  let bestScore = -1;
  for (const link of links) {
    const href = attr(link.attrs, "href") || toPlain(link.text);
    const url = safeUrl(href, base);
    if (!url) continue;
    const rel = attr(link.attrs, "rel").toLowerCase();
    let score = 1;
    if (!rel || rel === "alternate") score += 5;
    if (rel.includes("self") || rel.includes("replies") || rel.includes("enclosure")) score -= 4;
    if (score > bestScore) {
      bestScore = score;
      best = url;
    }
  }
  if (best) return best;
  const guid = walkElements(block, "guid", 1)[0];
  if (!guid) return "";
  if (attr(guid.attrs, "ispermalink").toLowerCase() === "false") return "";
  return safeUrl(toPlain(guid.text), base);
}
function parseDate(block) {
  for (const name of ["published", "pubdate", "date", "updated", "modified"]) {
    const el = walkElements(block, name, 1)[0];
    if (!el) continue;
    const raw = toPlain(el.text);
    if (!raw) continue;
    const ms = Date.parse(raw);
    if (!Number.isNaN(ms)) return new Date(ms).toISOString();
  }
  return null;
}
function excerptFrom(block) {
  for (const name of ["summary", "description", "encoded", "content"]) {
    const el = walkElements(block, name, 1)[0];
    if (!el) continue;
    const plain = tidyExcerpt(toPlain(el.text.slice(0, 8e3)));
    if (plain.length >= 20) return clip(plain, 300);
  }
  return "";
}
function compareItems(a, b) {
  if (a.date && b.date && a.date !== b.date) return a.date < b.date ? 1 : -1;
  if (a.date && !b.date) return -1;
  if (!a.date && b.date) return 1;
  return 0;
}
function isFeedDocument(xml) {
  const head = xml.slice(0, 8e3).toLowerCase();
  return head.includes("<rss") || head.includes("<feed") || head.includes("<rdf");
}
function extractBlocks(xml, tag) {
  const blocks = [];
  const closeToken = "</" + tag + ">";
  let from = 0;
  while (blocks.length < 20) {
    const start = indexOfTag(xml, tag, from);
    if (start === -1) break;
    const end = indexOfOutsideCdata(xml, closeToken, start, true);
    if (end === -1) break;
    blocks.push(xml.slice(start, end + closeToken.length));
    from = end + closeToken.length;
  }
  return blocks;
}
function indexOfTag(xml, tag, from) {
  const needle = "<" + tag;
  let pos = from;
  while (pos < xml.length) {
    const start = indexOfOutsideCdata(xml, needle, pos, true);
    if (start === -1) return -1;
    const next = xml[start + needle.length];
    if (next === ">" || next === "/" || /\s/.test(next || "")) return start;
    pos = start + needle.length;
  }
  return -1;
}
function indexOfOutsideCdata(xml, token, from, caseInsensitive) {
  const hay = caseInsensitive ? xml.toLowerCase() : xml;
  const needle = caseInsensitive ? token.toLowerCase() : token;
  let pos = from;
  while (pos < xml.length) {
    const cdata = xml.indexOf("<![CDATA[", pos);
    const found = hay.indexOf(needle, pos);
    if (found === -1) return -1;
    if (cdata !== -1 && cdata < found) {
      const end = xml.indexOf("]]>", cdata + 9);
      if (end === -1) return -1;
      pos = end + 3;
      continue;
    }
    return found;
  }
  return -1;
}
function walkElements(xml, localName, limit) {
  const want = localName.toLowerCase();
  const found = [];
  const max = limit || 40;
  let i = 0;
  while (i < xml.length && found.length < max) {
    if (xml.startsWith("<![CDATA[", i)) {
      const end2 = xml.indexOf("]]>", i + 9);
      i = end2 === -1 ? xml.length : end2 + 3;
      continue;
    }
    if (xml.startsWith("<!--", i)) {
      const end2 = xml.indexOf("-->", i + 4);
      i = end2 === -1 ? xml.length : end2 + 3;
      continue;
    }
    if (xml[i] !== "<" || xml[i + 1] === "/" || xml[i + 1] === "?" || xml[i + 1] === "!") {
      i += 1;
      continue;
    }
    const nameStart = i + 1;
    let j = nameStart;
    while (j < xml.length && /[A-Za-z0-9_.:-]/.test(xml[j])) j += 1;
    const full = xml.slice(nameStart, j);
    const local = (full.includes(":") ? full.slice(full.lastIndexOf(":") + 1) : full).toLowerCase();
    const gt = xml.indexOf(">", j);
    if (gt === -1) break;
    const openTag = xml.slice(i, gt + 1);
    if (local !== want) {
      i = gt + 1;
      continue;
    }
    if (xml[gt - 1] === "/") {
      found.push({ attrs: openTag, text: "" });
      i = gt + 1;
      continue;
    }
    const close = "</" + full + ">";
    const end = indexOfOutsideCdata(xml, close, gt + 1, true);
    if (end === -1) break;
    found.push({ attrs: openTag, text: xml.slice(gt + 1, end) });
    i = end + close.length;
  }
  return found;
}
function attr(tag, name) {
  const re = new RegExp("\\b" + name + `\\s*=\\s*("([^"]*)"|'([^']*)')`, "i");
  const match = String(tag || "").match(re);
  if (!match) return "";
  return decodeXml(match[2] != null ? match[2] : match[3] || "");
}
function toPlain(raw) {
  let text = unwrapCdata(String(raw || ""));
  text = decodeXml(text);
  if (text.includes("&lt;") || text.includes("&amp;") || text.includes("&#")) text = decodeXml(text);
  text = text.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ");
  text = text.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ");
  text = text.replace(/<[^>]+>/g, " ");
  text = decodeXml(text);
  return cleanText(text);
}
function tidyExcerpt(text) {
  let cleaned = text.replace(/\bRead full topic\b\.?/gi, " ").replace(/\b\d+\s+posts?\s+-\s+\d+\s+participants?\b/gi, " ").replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\s*submitted by\s+\/?u\/\S+[\s\S]*$/i, " ").replace(/\[link\]|\[comments\]/gi, " ");
  cleaned = cleanText(cleaned);
  if (/^submitted by\b/i.test(cleaned) || cleaned.length < 20) return "";
  return cleaned;
}
function isReddit(url) {
  try {
    return isRedditHost(new URL(url).host);
  } catch (err) {
    return false;
  }
}
function isRedditHost(host) {
  return host === "reddit.com" || host === "www.reddit.com" || String(host || "").endsWith(".reddit.com");
}
function unwrapCdata(text) {
  const wrapped = text.match(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/);
  if (wrapped) return wrapped[1];
  return text.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
}
function decodeXml(text) {
  return String(text).replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, (all, ent) => {
    if (ent === "amp") return "&";
    if (ent === "lt") return "<";
    if (ent === "gt") return ">";
    if (ent === "quot") return '"';
    if (ent === "apos") return "'";
    const code = ent[1] === "x" || ent[1] === "X" ? parseInt(ent.slice(2), 16) : parseInt(ent.slice(1), 10);
    if (!Number.isFinite(code) || code < 0 || code > 1114111) return all;
    try {
      return String.fromCodePoint(code);
    } catch (err) {
      return all;
    }
  });
}
function cleanText(text) {
  return String(text || "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/\s+/g, " ").trim();
}
function clip(text, max) {
  if (!text || text.length <= max) return text || "";
  let cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  if (space >= max - 80) cut = cut.slice(0, space);
  cut = cut.replace(/[.,;:!\-–—\s]+$/, "");
  if (cut.length > max - 1) cut = cut.slice(0, max - 1).replace(/[.,;:!\-–—\s]+$/, "");
  return cut + "\u2026";
}
function safeUrl(value, base) {
  const raw = cleanText(value);
  if (!raw) return "";
  try {
    const url = base ? new URL(raw, base) : new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    return url.href;
  } catch (err) {
    return "";
  }
}
async function readText(response, maxBytes) {
  if (!response.body || !response.body.getReader) {
    const text = await response.text();
    return text.slice(0, maxBytes);
  }
  const reader = response.body.getReader();
  const chunks = [];
  let received = 0;
  try {
    while (received < maxBytes) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value || !value.byteLength) continue;
      const room = maxBytes - received;
      if (value.byteLength > room) {
        chunks.push(value.subarray(0, room));
        received += room;
        break;
      }
      chunks.push(value);
      received += value.byteLength;
    }
  } finally {
    try {
      await reader.cancel();
    } catch (err) {
    }
  }
  const buf = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    buf.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(buf);
}
async function cancelBody(response) {
  try {
    if (response.body && response.body.cancel) await response.body.cancel();
  } catch (err) {
  }
}
function sleep(ms) {
  if (!ms) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}
async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let cursor = 0;
  const workers = Math.min(limit, items.length) || 0;
  async function worker() {
    for (; ; ) {
      const index = cursor;
      cursor += 1;
      if (index >= items.length) return;
      out[index] = await fn(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: workers }, () => worker()));
  return out;
}

// workers/feeds-refresh/src/images.js
var IMAGE_KEY = "feeds:images";
var OG_LIMIT = 40;
var OG_TIMEOUT_MS = 4e3;
var OG_CONCURRENCY = 4;
var MISS_TTL_MS = 7 * 24 * 60 * 60 * 1e3;
var CACHE_CAP = 1500;
var PAGE_BYTES = 8e4;
async function attachImages(env, feeds, fetchImpl = fetch) {
  const cache = await readCache(env);
  const now = Date.now();
  const missing = [];
  for (const feed of feeds || []) {
    if (isRedditFeed(feed)) continue;
    for (const item of feed.items || []) {
      if (item.image && safeImageUrl(item.image)) continue;
      const cached = cache[item.url];
      if (cached && cached.image) {
        item.image = cached.image;
        continue;
      }
      if (cached && !cached.image && now - cached.at < MISS_TTL_MS) continue;
      if (!/^https:\/\//i.test(item.url || "")) continue;
      missing.push(item);
    }
  }
  missing.sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  const batch = missing.slice(0, OG_LIMIT);
  let cursor = 0;
  async function worker() {
    for (; ; ) {
      const index = cursor;
      cursor += 1;
      if (index >= batch.length) return;
      const item = batch[index];
      const image = await fetchOgImage(item.url, fetchImpl);
      cache[item.url] = { image: image || "", at: now };
      if (image) item.image = image;
    }
  }
  await Promise.all(Array.from({ length: Math.min(OG_CONCURRENCY, batch.length) }, () => worker()));
  await writeCache(env, cache);
  return { lookedUp: batch.length };
}
function isRedditFeed(feed) {
  const intake = feed && (feed.intake || feed.type) || "";
  if (intake === "arctic-shift") return true;
  return /reddit\.com|arctic-shift\.photon-reddit\.com/i.test(String(feed && feed.feed_url || ""));
}
async function readCache(env) {
  try {
    if (!env || !env.SUBSCRIBERS || typeof env.SUBSCRIBERS.get !== "function") return {};
    const raw = await env.SUBSCRIBERS.get(IMAGE_KEY, "json");
    if (raw && typeof raw === "object") return raw;
    if (typeof raw === "string" && raw) return JSON.parse(raw);
  } catch (err) {
    return {};
  }
  return {};
}
async function writeCache(env, cache) {
  const entries = Object.entries(cache);
  if (entries.length > CACHE_CAP) {
    entries.sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
    cache = Object.fromEntries(entries.slice(0, CACHE_CAP));
  }
  await env.SUBSCRIBERS.put(IMAGE_KEY, JSON.stringify(cache));
}
async function fetchOgImage(pageUrl, fetchImpl) {
  try {
    const res = await fetchImpl(pageUrl, {
      method: "GET",
      redirect: "follow",
      headers: {
        "User-Agent": "HANewsBot/1.0 (+https://hanews.org/feeds)",
        Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8"
      },
      signal: AbortSignal.timeout(OG_TIMEOUT_MS)
    });
    if (!res.ok) {
      if (res.body && res.body.cancel) await res.body.cancel();
      return "";
    }
    const type = (res.headers.get("content-type") || "").toLowerCase();
    if (type && !type.includes("html") && !type.includes("xml")) {
      if (res.body && res.body.cancel) await res.body.cancel();
      return "";
    }
    const html = await readHead(res);
    return pickMetaImage(html, pageUrl);
  } catch (err) {
    return "";
  }
}
async function readHead(response) {
  if (!response.body || !response.body.getReader) {
    const text = await response.text();
    return text.slice(0, PAGE_BYTES);
  }
  const reader = response.body.getReader();
  const chunks = [];
  let received = 0;
  try {
    while (received < PAGE_BYTES) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      chunks.push(value);
      received += value.byteLength;
    }
  } finally {
    try {
      await reader.cancel();
    } catch (err) {
    }
  }
  const buf = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    const slice = chunk.byteLength > buf.length - offset ? chunk.subarray(0, buf.length - offset) : chunk;
    buf.set(slice, offset);
    offset += slice.byteLength;
    if (offset >= buf.length) break;
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(buf);
}
function pickMetaImage(html, pageUrl) {
  const tags = String(html || "").match(/<meta\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const key = (/(?:property|name)\s*=\s*("([^"]*)"|'([^']*)')/i.exec(tag)?.[2] || /(?:property|name)\s*=\s*("([^"]*)"|'([^']*)')/i.exec(tag)?.[3] || "").toLowerCase();
    if (key !== "og:image" && key !== "og:image:url" && key !== "twitter:image" && key !== "twitter:image:src") {
      continue;
    }
    const content = /content\s*=\s*"([^"]*)"/i.exec(tag)?.[1] || /content\s*=\s*'([^']*)'/i.exec(tag)?.[1] || "";
    const url = safeImageUrl(decode(content), pageUrl);
    if (url) return url;
  }
  return "";
}
function decode(value) {
  return String(value || "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').trim();
}

// workers/feeds-refresh/src/index.js
var FEEDS_KEY = "feeds:aggregate";
async function runRefresh(env) {
  const started = Date.now();
  const fresh = await refreshFeeds(activeFeeds(feeds_default), { timeoutMs: 8e3 });
  const merged = mergeResults(null, fresh);
  for (const feed of merged) {
    for (const item of feed.items || []) {
      item.topic = classifyItem(item, feed);
    }
  }
  try {
    await attachImages(env, merged);
  } catch (err) {
    console.log("feeds image lookup failed");
  }
  const aggregate = {
    refreshedAt: (/* @__PURE__ */ new Date()).toISOString(),
    stale: false,
    freshForMs: aggregateFreshForMs(merged),
    feeds: merged
  };
  if (!env || !env.SUBSCRIBERS || typeof env.SUBSCRIBERS.put !== "function") {
    throw new Error("SUBSCRIBERS KV is not bound");
  }
  await env.SUBSCRIBERS.put(FEEDS_KEY, JSON.stringify(aggregate));
  const failed = merged.filter((feed) => !feed.ok);
  return {
    ok: merged.length - failed.length,
    failed: failed.length,
    total: merged.length,
    ms: Date.now() - started,
    refreshedAt: aggregate.refreshedAt,
    failures: failed.map((feed) => ({
      name: feed.name,
      error: feed.error || "error"
    }))
  };
}
function keyMatches(provided, expected) {
  if (typeof provided !== "string" || typeof expected !== "string" || expected.length === 0) {
    return false;
  }
  if (provided.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < provided.length; i++) {
    diff |= provided.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}
var index_default = {
  async scheduled(_controller, env, _ctx) {
    const summary = await runRefresh(env);
    console.log(
      "feeds refresh ok=" + summary.ok + " fail=" + summary.failed + " ms=" + summary.ms
    );
  },
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method !== "POST" || url.pathname !== "/refresh") {
      return new Response("Not found", { status: 404 });
    }
    const provided = request.headers.get("x-refresh-key") || "";
    if (!keyMatches(provided, env && env.REFRESH_KEY)) {
      return new Response("Not found", { status: 404 });
    }
    try {
      const summary = await runRefresh(env);
      return Response.json(summary);
    } catch (err) {
      console.log("feeds refresh failed");
      return Response.json({ ok: 0, failed: 0, error: "refresh failed" }, { status: 500 });
    }
  }
};
export {
  index_default as default,
  runRefresh
};
