// data/feeds.json
var feeds_default = {
  generated_at: "2026-12-30T08:20:05-04:00",
  generated_at_ast: "2026-12-30 8:20 AM AST",
  stale_cutoff: "2026-10-31",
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
    "Home Assistant": 84,
    "Matter & Thread": 23,
    "OpenWrt & networking": 27,
    "ESPHome & DIY": 26,
    "LoRaWAN & mesh radio": 23,
    "Smart home news": 28
  },
  counts_by_status: {
    keep: 14,
    deprioritize: 99,
    add: 93,
    replace: 5
  },
  counts_by_priority: {
    high: 37,
    low: 99,
    normal: 75
  },
  total: 211,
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
    },
    {
      name: "The Smart Home Newsletter",
      site_url: "https://smarthomenewsletter.com/",
      feed_url: "https://smarthomenewsletter.com/rss.xml",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Weekly curated smart-home digest written by a Home Assistant custom-integration maintainer covering HA news, local hardware, and ecosystem changes.",
      newest_item_title: "Homey puts your home on a schedule \u{1F3E0}\u{1F4C5}, Harmony remotes go silent \u{1F4FA}\u{1F480}, an earthquake alarm \u{1F30D}\u{1F6A8}",
      newest_item_date: "2026-12-18T10:00:00-04:00",
      newest_item_date_ast: "2026-12-18 10:00 AM AST",
      newest_item_date_utc: "2026-12-18T14:00:00+00:00",
      sample_titles: [
        "Homey puts your home on a schedule \u{1F3E0}\u{1F4C5}, Harmony remotes go silent \u{1F4FA}\u{1F480}, an earthquake alarm \u{1F30D}\u{1F6A8}",
        "Update Home Assistant now \u{1F6A8}\u{1F3E0}, read your garage opener's new terms \u{1F697}\u{1F4DC}, a three-drum washer \u{1F9FA}",
        "HA closes Core to new integrations \u{1F3E0}\u{1F6AA}, Eight Sleep bricks its beds \u{1F6CF}\uFE0F\u{1F480}, a gecko on island time \u{1F98E}\u{1F334}",
        "The Nest app shuts down in January \u{1F4F1}\u23F3, New York bans AI toys \u{1F9F8}\u{1F6AB}, why band steering breaks Wi-Fi \u{1F4F6}",
        "Nest takes Matter sensors \u{1F321}\uFE0F, a cloud outage poisons hotel guests \u{1F3CA}, a fridge for pet food \u{1F431}"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: true
    },
    {
      name: "SmartHomeScene",
      site_url: "https://smarthomescene.com/",
      feed_url: "https://smarthomescene.com/feed/",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Hands-on Home Assistant guides, local remote-access comparisons, energy-monitoring plug tests, and multi-protocol device reviews.",
      newest_item_title: "Tuya Zigbee Noise Level Sensor ZY-N1 Review",
      newest_item_date: "2026-12-29T10:14:30-04:00",
      newest_item_date_ast: "2026-12-29 10:14 AM AST",
      newest_item_date_utc: "2026-12-29T14:14:30+00:00",
      sample_titles: [
        "Tuya Zigbee Noise Level Sensor ZY-N1 Review",
        "Sonoff TRV-ZBT Gen2 Zigbee Radiator Valve Review",
        "Home Assistant Helpers Explained: What Each Does & How to Use It",
        "Best Smart Plugs with Energy Monitoring for Home Assistant (EU)",
        "Best Home Assistant Remote Access Methods Compared (2027)"
      ],
      http_status: 200,
      notes: "Mixed Home Assistant coverage; some recent articles discuss Zigbee.",
      cors_browser_fetch: false
    },
    {
      name: "Joe Karlsson Blog",
      site_url: "https://www.joekarlsson.com/",
      feed_url: "https://www.joekarlsson.com/rss.xml",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Long-form engineering writeups on real-world Home Assistant automations, local voice assistants, and homelab networking.",
      newest_item_title: "Lidarr and its alternatives: self-hosted music downloaders in 2027",
      newest_item_date: "2026-12-17T10:19:52-04:00",
      newest_item_date_ast: "2026-12-17 10:19 AM AST",
      newest_item_date_utc: "2026-12-17T14:19:52+00:00",
      sample_titles: [
        "Lidarr and its alternatives: self-hosted music downloaders in 2027",
        "Homelab network setup: how I started, every upgrade, and what\u2019s next",
        "How to get started with a local voice assistant in Home Assistant in 2027",
        "I wrote a Roku app that turns my cheap projector into a mood light",
        "Meta wants $299 for an AI gadget. I built one for $40 and picked whose agent hears me"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false
    },
    {
      name: "Music Assistant Blog",
      site_url: "https://www.music-assistant.io/blog/",
      feed_url: "https://www.music-assistant.io/blog/rss.xml",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Official release announcements and feature walkthroughs for the Open Home Foundation's local whole-home audio platform for Home Assistant.",
      newest_item_title: "Open standards in 2026: A year of great progress",
      newest_item_date: "2026-12-22T20:00:00-04:00",
      newest_item_date_ast: "2026-12-22 8:00 PM AST",
      newest_item_date_utc: "2026-12-23T00:00:00+00:00",
      sample_titles: [
        "Open standards in 2026: A year of great progress",
        "Music Assistant 2.11: Make yourself at home",
        "Critical security update in Music Assistant 2.10.16",
        "Community Day 2026: You knocked it out of the park!",
        "Music Assistant 2.10: Turn up the fun"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false
    },
    {
      name: "Smart Home Addict",
      site_url: "https://smarthomeaddict.co.uk/",
      feed_url: "https://smarthomeaddict.co.uk/feed/",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Practical Home Assistant news, Matter server updates, dashboard tutorials, and smart-device checks (same creator as YouTube @SmartHomeAddict).",
      newest_item_title: "Are your cheap smart plugs a security risk? How to check yours (UK)",
      newest_item_date: "2026-12-28T04:58:28-04:00",
      newest_item_date_ast: "2026-12-28 4:58 AM AST",
      newest_item_date_utc: "2026-12-28T08:58:28+00:00",
      sample_titles: [
        "Are your cheap smart plugs a security risk? How to check yours (UK)",
        "Dirty Wrap: the Linux kernel bug that lets any user become root \u2014 patch your boxes",
        "Home Assistant Matter Server 9.4: pairing now checks your device\u2019s certification",
        "How to install HACS in Home Assistant",
        "Home Assistant 2022.8: Repairs, native Bluetooth and coloured maps"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false
    },
    {
      name: "SystemForHome",
      site_url: "https://www.systemforhome.com/",
      feed_url: "https://www.systemforhome.com/feed/",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Local-first Home Assistant dashboard guides, wiring advice, and no-subscription smart thermostat and lock roundups.",
      newest_item_title: "Best Home Assistant Themes 2026: Top Dark, Minimal & Glass Designs",
      newest_item_date: "2026-12-29T12:26:14-04:00",
      newest_item_date_ast: "2026-12-29 12:26 PM AST",
      newest_item_date_utc: "2026-12-29T16:26:14+00:00",
      sample_titles: [
        "Best Home Assistant Themes 2026: Top Dark, Minimal & Glass Designs",
        "Best Smart Thermostat Without Subscription in 2026: Top Local & Matter Picks",
        "10 Smart Home Wiring Design Ideas 2026: Complete Pre-Wire & Retrofit Guide",
        "Best Home Assistant Dashboards 2026: Top Designs, Themes & Tips",
        "Best Smart Locks Under $300 in 2026: Top Keyless Locks With No Monthly Fees"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false
    },
    {
      name: "Hackaday: Home Assistant",
      site_url: "https://hackaday.com/tag/home-assistant/",
      feed_url: "https://hackaday.com/tag/home-assistant/feed/",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Tag-filtered feed of creative DIY Home Assistant hardware builds, control screens, and local sensor projects.",
      newest_item_title: "MASS-ively Skeumorphic Interface Makes Digital Music Fun Again",
      newest_item_date: "2026-12-25T08:00:48-04:00",
      newest_item_date_ast: "2026-12-25 8:00 AM AST",
      newest_item_date_utc: "2026-12-25T12:00:48+00:00",
      sample_titles: [
        "MASS-ively Skeumorphic Interface Makes Digital Music Fun Again",
        "Making CO\u2082 Sensors Fail Visibly, Not Silently",
        "A Cheap and Easy Control Screen For Home Assistant",
        "Smarting Up a Doorbell with Zigbee",
        "A Complex Way to Push a Button"
      ],
      http_status: 200,
      notes: "Hack and project write-ups; deprioritized.",
      cors_browser_fetch: false
    },
    {
      name: "YouTube: Home Assistant",
      site_url: "https://www.youtube.com/@home_assistant",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCbX3YkedQunLt7EQAdVxh7w",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Official Home Assistant channel with monthly release parties, live demos, and feature walkthroughs straight from the core team.",
      newest_item_title: "Less accidental activation, more natural conversations. \u{1F5E3}\uFE0F",
      newest_item_date: "2026-12-18T11:27:32-04:00",
      newest_item_date_ast: "2026-12-18 11:27 AM AST",
      newest_item_date_utc: "2026-12-18T15:27:32+00:00",
      sample_titles: [
        "Less accidental activation, more natural conversations. \u{1F5E3}\uFE0F",
        "What's happening behind the scenes in your smart home? \u{1F440}",
        "One button, more possibilities! \u{1F4A1}",
        "No pause. Just say it in one go! \u{1F5E3}\uFE0F",
        "Are you tracking all the energy your home uses? \u26A1"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: BeardedTinker",
      site_url: "https://www.youtube.com/@BeardedTinker",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCuqokNoK8ZFNQdXxvlE129g",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Monthly Home Assistant marketplace picks, voice assistant updates, dashboard cards, and practical integration tutorials.",
      newest_item_title: "4 Home Assistant Marketplace Picks for December 2026",
      newest_item_date: "2026-12-19T13:00:31-04:00",
      newest_item_date_ast: "2026-12-19 1:00 PM AST",
      newest_item_date_utc: "2026-12-19T17:00:31+00:00",
      sample_titles: [
        "4 Home Assistant Marketplace Picks for December 2026",
        "I Turned Home Assistant Into Christmas Chaos!",
        "Home Assistant 2026.12 Makes Voice Assistants Smarter!",
        "I Gave AI 12 Hours to Fix My Broken Home Assistant",
        "I Tested Home Assistant Voice PE \u2014 Is the Official Voice Assistant Actually Better?"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: Smart Home Australia",
      site_url: "https://www.youtube.com/@smart_home_australia",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCWpo0lXRZA7F7sUQhx5M6FQ",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Clear, step-by-step Home Assistant release breakdowns, dashboard builds, and appliance/device automation tutorials.",
      newest_item_title: "Bambu Lab P2S + Home Assistant | Setup, Dashboards & Smart Automations",
      newest_item_date: "2026-12-23T13:00:08-04:00",
      newest_item_date_ast: "2026-12-23 1:00 PM AST",
      newest_item_date_utc: "2026-12-23T17:00:08+00:00",
      sample_titles: [
        "Bambu Lab P2S + Home Assistant | Setup, Dashboards & Smart Automations",
        "SwitchBot Hub 4 vs Hub 3 \u2013 Is the AI Upgrade Worth It?",
        "\u{1F50B} Small Battery. BIG Power. Smart Technology!",
        "Hume Health Band 2.0 Review | Metabolic Age, Sleep, Recovery & Longevity Tracking",
        "MOVA Rover X10 Review \u2013 The Ultimate 7-in-1 AI Robotic Pool Cleaner?"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: This Smart House",
      site_url: "https://www.youtube.com/@ThisSmartHouse",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCGaAf70zQAa01a_r_k1XJ1Q",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "Practical DIY Home Assistant panels, wall dashboards, local automation guides, and smart-home hardware tests.",
      newest_item_title: "Better Than a Tablet: My 10-Inch DIY Home Assistant Panel",
      newest_item_date: "2026-12-29T16:15:37-04:00",
      newest_item_date_ast: "2026-12-29 4:15 PM AST",
      newest_item_date_utc: "2026-12-29T20:15:37+00:00",
      sample_titles: [
        "Better Than a Tablet: My 10-Inch DIY Home Assistant Panel",
        "I Turned a $50 Sticky Note Into a Smart Home Dashboard",
        "Olight ArkTac Ultra vs ArkPro Ultra: Is It Worth the Upgrade?",
        "I Built a Home Assistant Wall Panel That Runs on My Old Alarm Wire",
        "I Made Home Assistant Run My Christmas Countdown"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: Byte of Geek",
      site_url: "https://www.youtube.com/@ByteOfGeek",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCU2nsuXb1xP_5DSgsik8J0Q",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Hands-on Home Assistant sensor builds, presence tracking tutorials, yearly feature recaps, and smart-device testing.",
      newest_item_title: "What's Inside Aqara's Christmas Gift Box? \u{1F384}",
      newest_item_date: "2026-12-24T16:00:09-04:00",
      newest_item_date_ast: "2026-12-24 4:00 PM AST",
      newest_item_date_utc: "2026-12-24T20:00:09+00:00",
      sample_titles: [
        "What's Inside Aqara's Christmas Gift Box? \u{1F384}",
        "What's Inside SONOFF's Christmas Gift Box? \u{1F384}",
        "What's Inside THIRDREALITY's Christmas Gift Box? \u{1F384}",
        "What's Inside Reolink's Christmas Gift Box? \u{1F384}",
        "Home Assistant 2026: The Biggest Changes of the Year"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: vCloudInfo",
      site_url: "https://www.youtube.com/@VCloudInfo",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UC301G8JJFzY0BZ_0lshpKpQ",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "Real-world Home Assistant troubleshooting, local failover tricks, HVAC monitoring, and everyday automation ideas.",
      newest_item_title: "Home Assistant Switches to Bluetooth When My Internet Drops",
      newest_item_date: "2026-12-28T18:00:13-04:00",
      newest_item_date_ast: "2026-12-28 6:00 PM AST",
      newest_item_date_utc: "2026-12-28T22:00:13+00:00",
      sample_titles: [
        "Home Assistant Switches to Bluetooth When My Internet Drops",
        "Kiosk Satellite Turned My Echo Show Into a Bluetooth Proxy",
        "How Home Assistant Helped Me Spot an AC Cooling Problem",
        "How I Put Live Camera Alerts on My Samsung TV with Home Assistant",
        "Why I Moved My AI Agent Off Telegram"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: Smart Home Circle",
      site_url: "https://www.youtube.com/@SmartHomeCircle",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCgWGycid4Pq0htjaHB1oc2g",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Step-by-step Home Assistant installation guides and beginner-friendly ESPHome/IR/sensor integration tutorials.",
      newest_item_title: "Stop Installing Home Assistant the Old Way - This Makes it Easy! #homeassistant #smarthome #install",
      newest_item_date: "2026-12-28T14:21:28-04:00",
      newest_item_date_ast: "2026-12-28 2:21 PM AST",
      newest_item_date_utc: "2026-12-28T18:21:28+00:00",
      sample_titles: [
        "Stop Installing Home Assistant the Old Way - This Makes it Easy! #homeassistant #smarthome #install",
        "How I Built a Universal IR Remote for Home Assistant | Infrared Proxy ESPHome Step By Step \u{1F680}",
        "I Built My Own Universal IR Remote with ESP32! #homeassistant #smarthome #infrared",
        "This \u20AC25 Sensor Does WAY More Than You Think! \u2014 SONOFF Matter SenseGuard SNWF-06P24",
        "This 25$ Sensor Does More Than You Think!"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: FutureProofHomes",
      site_url: "https://www.youtube.com/@FutureProofHomes",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCP9HhHCaFGLX85D51Z-rgiA",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Updates and tutorials on PoE local voice satellites and open-source smart speakers purpose-built for Home Assistant Assist.",
      newest_item_title: "A PoE Smart Speaker That Knows You're in the Room Home Assistant",
      newest_item_date: "2026-12-22T23:28:34-04:00",
      newest_item_date_ast: "2026-12-22 11:28 PM AST",
      newest_item_date_utc: "2026-12-23T03:28:34+00:00",
      sample_titles: [
        "A PoE Smart Speaker That Knows You're in the Room Home Assistant",
        "Pre-Assembled Satellite1 Smart Speaker for Pre-Order!",
        "We Built Our Own AI Smart Speaker\u2026 and It Sounds INSANELY Good (Home Assistant)",
        "Plug & Play AI Voice Assistant! #llm #voiceassistants #private",
        "Local LLM AI Voice Assistant (Nexus Sneak Peek)"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "Home Assistant Community: Community Guides",
      site_url: "https://community.home-assistant.io/c/community-guides/51",
      feed_url: "https://community.home-assistant.io/c/community-guides/51.rss",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "Curated, high-signal troubleshooting guides and step-by-step fixes written by experienced Home Assistant community members.",
      newest_item_title: "SmartWings (DUCTECH) Matter shades ignoring commands: diagnosis and a retry automation",
      newest_item_date: "2026-12-20T18:03:11-04:00",
      newest_item_date_ast: "2026-12-20 6:03 PM AST",
      newest_item_date_utc: "2026-12-20T22:03:11+00:00",
      sample_titles: [
        "SmartWings (DUCTECH) Matter shades ignoring commands: diagnosis and a retry automation",
        "Fix: U-tec Bright A19 Color bulbs miss color changes in Home Assistant (Xthings Cloud)",
        "Home Assistant Link mTLS Certificates",
        "[GUIDE] How to cast YouTube videos from your phone to any Android-based device using FCast (e.g. Kiosk Satellite, Tablet Dashboard, etc.)",
        "Relay, SSR, transistor or MOSFET? Choosing outputs for ESPHome loads (pumps, valves, locks, LED strips, heaters)"
      ],
      http_status: 200,
      notes: "Forum feed; includes support discussions.",
      cors_browser_fetch: false
    },
    {
      name: "Home Assistant Community: Blueprints Exchange",
      site_url: "https://community.home-assistant.io/c/blueprints-exchange/53",
      feed_url: "https://community.home-assistant.io/c/blueprints-exchange/53.rss",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "Ready-to-import Home Assistant automation and script blueprints shared by the community.",
      newest_item_title: "Script blueprint: open or play a Jellyfin title on a Google TV (Wholphin app)",
      newest_item_date: "2026-12-30T01:40:02-04:00",
      newest_item_date_ast: "2026-12-30 1:40 AM AST",
      newest_item_date_utc: "2026-12-30T05:40:02+00:00",
      sample_titles: [
        "Script blueprint: open or play a Jellyfin title on a Google TV (Wholphin app)",
        "Z2M: Light On/Off/Dimmer for LK Wiser 4-button battery switch (550D6001)",
        "INSTA Matter Push Button Module from JUNG, Gira, and SMATTEX",
        "Show what\u2019s playing on your speakers in the corner of your TV for eight seconds",
        "Auto-install an update with Activity logging"
      ],
      http_status: 200,
      notes: "Forum feed; includes support discussions.",
      cors_browser_fetch: false
    },
    {
      name: "Home Assistant Community: Voice Assistant",
      site_url: "https://community.home-assistant.io/c/configuration/voice-assistant/49",
      feed_url: "https://community.home-assistant.io/c/configuration/voice-assistant/49.rss",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Active community discussions on configuring local Assist pipelines, wake words, voice satellites, and LLM agents.",
      newest_item_title: "How do you manage your ESP32-S3-Box-3 Voice Satellite Software",
      newest_item_date: "2026-12-29T17:20:41-04:00",
      newest_item_date_ast: "2026-12-29 5:20 PM AST",
      newest_item_date_utc: "2026-12-29T21:20:41+00:00",
      sample_titles: [
        "How do you manage your ESP32-S3-Box-3 Voice Satellite Software",
        "Voice System Changeover",
        "Alexa Media Player \u2013 Music requests with selectable Echo devices and multiroom audio from a custom dashboard",
        "What LLM are people using these days for their voice assistant?",
        "Help! HA Voice PE won't respond to my daughter"
      ],
      http_status: 200,
      notes: "Forum feed; includes support discussions.",
      cors_browser_fetch: false
    },
    {
      name: "Home Assistant Community: Energy",
      site_url: "https://community.home-assistant.io/c/energy/57",
      feed_url: "https://community.home-assistant.io/c/energy/57.rss",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Practical help and configurations for Home Assistant's Energy Dashboard, smart meters, solar inverters, and power monitoring.",
      newest_item_title: "Fridge is showing more consumed energy than obtained from the grid",
      newest_item_date: "2026-12-26T17:50:44-04:00",
      newest_item_date_ast: "2026-12-26 5:50 PM AST",
      newest_item_date_utc: "2026-12-26T21:50:44+00:00",
      sample_titles: [
        "Fridge is showing more consumed energy than obtained from the grid",
        "Question: How to tell how much power the grid is curtailing?",
        "Home consumption with Homewizard P1 and Envoy Gateway",
        "Refoss EM16P and EM06P Review - awesome!",
        "Energy Overview merges forecast and measured grid data \u2013 feature request #6047"
      ],
      http_status: 200,
      notes: "Forum feed; includes support discussions.",
      cors_browser_fetch: false
    },
    {
      name: "Home Assistant Community: Dashboards & Frontend",
      site_url: "https://community.home-assistant.io/c/projects/frontend/34",
      feed_url: "https://community.home-assistant.io/c/projects/frontend/34.rss",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Community-built Home Assistant dashboard layouts, tablet kiosk setups, and custom frontend cards.",
      newest_item_title: "X-Sense Smoke Alarm Mushroom Status Cards",
      newest_item_date: "2026-12-28T19:08:31-04:00",
      newest_item_date_ast: "2026-12-28 7:08 PM AST",
      newest_item_date_utc: "2026-12-28T23:08:31+00:00",
      sample_titles: [
        "X-Sense Smoke Alarm Mushroom Status Cards",
        "Dashboards on my android calendar tablet",
        "Full Weather Dashboard - Works great with the rain overlay card I just posted",
        "Add a live rain or snow overlay to your dash!",
        "Stationglass Weather Card"
      ],
      http_status: 200,
      notes: "Forum feed; includes support discussions.",
      cors_browser_fetch: false
    },
    {
      name: "Home Assistant Community: Hardware",
      site_url: "https://community.home-assistant.io/c/hardware/22",
      feed_url: "https://community.home-assistant.io/c/hardware/22.rss",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Community recommendations and compatibility reports for smart switches, mini PCs, voice hardware, and sensors.",
      newest_item_title: "Home Assistant Connect Zigbee ZBT-2 & Z-Wave ZWA-2 with 90 degree joint?",
      newest_item_date: "2026-12-29T11:01:38-04:00",
      newest_item_date_ast: "2026-12-29 11:01 AM AST",
      newest_item_date_utc: "2026-12-29T15:01:38+00:00",
      sample_titles: [
        "Home Assistant Connect Zigbee ZBT-2 & Z-Wave ZWA-2 with 90 degree joint?",
        "Replacing Alexa with Home Assistant Voice or Atom",
        "I could use a Smart light switch recommendation (uk) 2026/2027",
        "Google Nest Cam Indoor (wired, 3rd gen) \u2013 Compatible with Home Assistant?",
        "Tablet (wall mount) advice needed"
      ],
      http_status: 200,
      notes: "Forum feed; includes support discussions.",
      cors_browser_fetch: false
    },
    {
      name: "Home Assistant Android Companion releases",
      site_url: "https://github.com/home-assistant/android",
      feed_url: "https://github.com/home-assistant/android/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Official release notes for the Home Assistant Android app, including Android Auto, Wear OS, notifications, and device sensors.",
      newest_item_title: "2026.12.6",
      newest_item_date: "2026-12-29T12:05:10-04:00",
      newest_item_date_ast: "2026-12-29 12:05 PM AST",
      newest_item_date_utc: "2026-12-29T16:05:10+00:00",
      sample_titles: [
        "2026.12.6",
        "2026.12.5",
        "2026.12.4",
        "2026.12.3",
        "2026.12.2"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf. Feed response was 994,534 bytes, above the worker's 800,000-byte read limit; check that truncated XML still parses.",
      cors_browser_fetch: false
    },
    {
      name: "Home Assistant iOS Companion releases",
      site_url: "https://github.com/home-assistant/iOS",
      feed_url: "https://github.com/home-assistant/iOS/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Official release notes for the Home Assistant Apple/iOS app, covering widgets, CarPlay, Apple Watch, and Assist.",
      newest_item_title: "2026.12.0 (3418)",
      newest_item_date: "2026-11-30T05:11:02-04:00",
      newest_item_date_ast: "2026-11-30 5:11 AM AST",
      newest_item_date_utc: "2026-11-30T09:11:02+00:00",
      sample_titles: [
        "2026.12.0 (3418)",
        "2026.10.3 (3322)",
        "2026.10.2 (3225)",
        "2026.10.1 (3213)",
        "2026.9.3 (3126)"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Home Assistant Voice PE firmware releases",
      site_url: "https://github.com/esphome/home-assistant-voice-pe",
      feed_url: "https://github.com/esphome/home-assistant-voice-pe/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Firmware releases for the official Home Assistant Voice Preview Edition local voice satellite.",
      newest_item_title: "26.12.1",
      newest_item_date: "2026-12-29T20:32:32-04:00",
      newest_item_date_ast: "2026-12-29 8:32 PM AST",
      newest_item_date_utc: "2026-12-30T00:32:32+00:00",
      sample_titles: [
        "26.12.1",
        "26.12.0",
        "26.11.0",
        "26.9.0",
        "26.6.0"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Home Assistant Frontend releases",
      site_url: "https://github.com/home-assistant/frontend",
      feed_url: "https://github.com/home-assistant/frontend/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Release feed for the Home Assistant web UI and dashboard engine.",
      newest_item_title: "@home-assistant/frontend-sdk 0.1.0-beta.0",
      newest_item_date: "2026-12-23T11:38:52-04:00",
      newest_item_date_ast: "2026-12-23 11:38 AM AST",
      newest_item_date_utc: "2026-12-23T15:38:52+00:00",
      sample_titles: [
        "@home-assistant/frontend-sdk 0.1.0-beta.0",
        "@home-assistant/components 0.1.0-beta.1",
        "20261223.0",
        "20261125.7",
        "20261125.6"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Mushroom Cards releases",
      site_url: "https://github.com/piitaya/lovelace-mushroom",
      feed_url: "https://github.com/piitaya/lovelace-mushroom/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Release updates for one of the most popular minimalist dashboard card packs in Home Assistant.",
      newest_item_title: "v5.5.1",
      newest_item_date: "2026-12-23T07:34:30-04:00",
      newest_item_date_ast: "2026-12-23 7:34 AM AST",
      newest_item_date_utc: "2026-12-23T11:34:30+00:00",
      sample_titles: [
        "v5.5.1",
        "v5.5.0",
        "v5.4.0",
        "v5.3.0",
        "v5.2.3"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Bubble Card releases",
      site_url: "https://github.com/Clooos/Bubble-Card",
      feed_url: "https://github.com/Clooos/Bubble-Card/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for the widely used pop-up and mobile-friendly Bubble Card dashboard suite.",
      newest_item_title: "Bubble Card v3.4.3",
      newest_item_date: "2026-10-31T09:44:17-04:00",
      newest_item_date_ast: "2026-10-31 9:44 AM AST",
      newest_item_date_utc: "2026-10-31T13:44:17+00:00",
      sample_titles: [
        "Bubble Card v3.4.3",
        "Bubble Card v3.4.1",
        "Bubble Card v3.4.2",
        "Bubble Card v3.4.0",
        "Bubble Card v3.3.0"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Button Card releases",
      site_url: "https://github.com/custom-cards/button-card",
      feed_url: "https://github.com/custom-cards/button-card/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for the flagship custom button card powering heavily customized Home Assistant dashboards.",
      newest_item_title: "v7.1.1",
      newest_item_date: "2026-11-30T03:52:07-04:00",
      newest_item_date_ast: "2026-11-30 3:52 AM AST",
      newest_item_date_utc: "2026-11-30T07:52:07+00:00",
      sample_titles: [
        "v7.1.1",
        "v7.1.0",
        "v7.1.0-dev.4",
        "v7.1.0-dev.3",
        "v7.1.0-dev.1"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Browser Mod releases",
      site_url: "https://github.com/thomasloven/hass-browser_mod",
      feed_url: "https://github.com/thomasloven/hass-browser_mod/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Updates for turning wall tablets and browsers into controllable Home Assistant media players, pop-ups, and sensors.",
      newest_item_title: "v4.0.0-beta.0",
      newest_item_date: "2026-12-29T22:25:54-04:00",
      newest_item_date_ast: "2026-12-29 10:25 PM AST",
      newest_item_date_utc: "2026-12-30T02:25:54+00:00",
      sample_titles: [
        "v4.0.0-beta.0",
        "v3.6.1",
        "v3.6.1-beta.0",
        "v3.6.0",
        "v3.6.0-beta.0"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Advanced Camera Card releases",
      site_url: "https://github.com/dermotduffy/advanced-camera-card",
      feed_url: "https://github.com/dermotduffy/advanced-camera-card/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for the leading Home Assistant live camera and Frigate/NVR dashboard card (formerly Frigate Card).",
      newest_item_title: "v8.3.0",
      newest_item_date: "2026-12-13T19:38:08-04:00",
      newest_item_date_ast: "2026-12-13 7:38 PM AST",
      newest_item_date_utc: "2026-12-13T23:38:08+00:00",
      sample_titles: [
        "v8.3.0",
        "v8.2.0",
        "v8.1.0",
        "v8.0.2",
        "v8.0.1"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Energy Flow Card Plus releases",
      site_url: "https://github.com/flixlix/energy-flow-card-plus",
      feed_url: "https://github.com/flixlix/energy-flow-card-plus/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for the enhanced Home Assistant energy distribution card supporting solar, grid, batteries, and individual devices.",
      newest_item_title: "v0.5.2",
      newest_item_date: "2026-12-18T11:07:14-04:00",
      newest_item_date_ast: "2026-12-18 11:07 AM AST",
      newest_item_date_utc: "2026-12-18T15:07:14+00:00",
      sample_titles: [
        "v0.5.2",
        "v0.5.2-beta.4",
        "v0.5.2-beta.3",
        "v0.5.2-beta.2",
        "v0.5.2-beta.1"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Power Flow Card Plus releases",
      site_url: "https://github.com/flixlix/power-flow-card-plus",
      feed_url: "https://github.com/flixlix/power-flow-card-plus/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for the real-time live power-flow visualization card for Home Assistant dashboards.",
      newest_item_title: "v0.6.2",
      newest_item_date: "2026-12-18T11:07:31-04:00",
      newest_item_date_ast: "2026-12-18 11:07 AM AST",
      newest_item_date_utc: "2026-12-18T15:07:31+00:00",
      sample_titles: [
        "v0.6.2",
        "v0.6.2-beta.4",
        "v0.6.2-beta.3",
        "v0.6.2-beta.2",
        "v0.6.2-beta.1"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Spook for Home Assistant releases",
      site_url: "https://github.com/frenck/spook",
      feed_url: "https://github.com/frenck/spook/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Updates to Frenck's power-user toolbox that adds repair checks and extra services to Home Assistant.",
      newest_item_title: "v6.2.0",
      newest_item_date: "2026-12-28T10:13:54-04:00",
      newest_item_date_ast: "2026-12-28 10:13 AM AST",
      newest_item_date_utc: "2026-12-28T14:13:54+00:00",
      sample_titles: [
        "v6.2.0",
        "v6.1.0",
        "v6.0.0",
        "v5.12.0",
        "v5.11.1"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf. Feed response was 1,076,879 bytes, above the worker's 800,000-byte read limit; check that truncated XML still parses.",
      cors_browser_fetch: false
    },
    {
      name: "Adaptive Lighting releases",
      site_url: "https://github.com/basnijholt/adaptive-lighting",
      feed_url: "https://github.com/basnijholt/adaptive-lighting/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for the essential circadian lighting custom integration for Home Assistant.",
      newest_item_title: "v1.35.1",
      newest_item_date: "2026-12-11T03:30:21-04:00",
      newest_item_date_ast: "2026-12-11 3:30 AM AST",
      newest_item_date_utc: "2026-12-11T07:30:21+00:00",
      sample_titles: [
        "v1.35.1",
        "v1.35.0",
        "v1.34.1: New Interactive Simulator Studio",
        "v1.34.0",
        "v1.33.1"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Bermuda BLE Trilateration releases",
      site_url: "https://github.com/agittins/bermuda",
      feed_url: "https://github.com/agittins/bermuda/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for room-level Bluetooth presence tracking using ESPHome Bluetooth proxies inside Home Assistant.",
      newest_item_title: "v0.9.0-pre1",
      newest_item_date: "2026-12-01T05:53:04-04:00",
      newest_item_date_ast: "2026-12-01 5:53 AM AST",
      newest_item_date_utc: "2026-12-01T09:53:04+00:00",
      sample_titles: [
        "v0.9.0-pre1",
        "v0.8.7",
        "v0.8.7-beta0",
        "v0.8.6 It lives...",
        "v0.8.5 Perception of Prodigal Proxies"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Alarmo releases",
      site_url: "https://github.com/nielsfaber/alarmo",
      feed_url: "https://github.com/nielsfaber/alarmo/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for the popular UI-driven DIY home alarm system integration for Home Assistant.",
      newest_item_title: "v1.10.20",
      newest_item_date: "2026-11-28T02:20:06-04:00",
      newest_item_date_ast: "2026-11-28 2:20 AM AST",
      newest_item_date_utc: "2026-11-28T06:20:06+00:00",
      sample_titles: [
        "v1.10.20",
        "v1.10.19",
        "v1.10.18",
        "v1.10.17",
        "v1.10.16"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Powercalc releases",
      site_url: "https://github.com/bramstroker/homeassistant-powercalc",
      feed_url: "https://github.com/bramstroker/homeassistant-powercalc/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Updates for virtual power and energy monitoring sensors in Home Assistant.",
      newest_item_title: "Development build",
      newest_item_date: "2026-12-30T06:12:03-04:00",
      newest_item_date_ast: "2026-12-30 6:12 AM AST",
      newest_item_date_utc: "2026-12-30T10:12:03+00:00",
      sample_titles: [
        "Development build",
        "v1.28.0 \u{1F308}",
        "v1.27.1 \u{1F308}",
        "Merge pull request #5184 from bramstroker/release/measure-v0.14.3",
        "Merge pull request #5120 from bramstroker/release/measure-v0.14.2"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Tuya Local releases",
      site_url: "https://github.com/make-all/tuya-local",
      feed_url: "https://github.com/make-all/tuya-local/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for liberating Wi-Fi Tuya smart devices into local-only Home Assistant control.",
      newest_item_title: "2026.12.2 It's 4 in the morning, the end of December",
      newest_item_date: "2026-12-30T06:13:23-04:00",
      newest_item_date_ast: "2026-12-30 6:13 AM AST",
      newest_item_date_utc: "2026-12-30T10:13:23+00:00",
      sample_titles: [
        "2026.12.2 It's 4 in the morning, the end of December",
        "2026.12.1 It's 4 in the morning, the end of December",
        "2026.12.0 Say goodbye to the camera",
        "2026.11.2 November Spawned a Monster",
        "2026.11.1 My tea's gone cold"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Node-RED releases",
      site_url: "https://github.com/node-red/node-red",
      feed_url: "https://github.com/node-red/node-red/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for the visual flow-based automation engine widely paired with Home Assistant.",
      newest_item_title: "4.1.20: Maintenance Release",
      newest_item_date: "2026-12-18T07:22:38-04:00",
      newest_item_date_ast: "2026-12-18 7:22 AM AST",
      newest_item_date_utc: "2026-12-18T11:22:38+00:00",
      sample_titles: [
        "4.1.20: Maintenance Release",
        "5.0.12: Maintenance Release",
        "4.1.19: Maintenance Release",
        "5.0.11",
        "4.1.18: Maintenance Release"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "AppDaemon releases",
      site_url: "https://github.com/AppDaemon/appdaemon",
      feed_url: "https://github.com/AppDaemon/appdaemon/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for the Python automation engine used by advanced Home Assistant builders.",
      newest_item_title: "4.6.0",
      newest_item_date: "2026-12-21T12:06:52-04:00",
      newest_item_date_ast: "2026-12-21 12:06 PM AST",
      newest_item_date_utc: "2026-12-21T16:06:52+00:00",
      sample_titles: [
        "4.6.0",
        "4.5.16",
        "4.5.15",
        "4.5.14",
        "4.5.13"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Pyscript for Home Assistant releases",
      site_url: "https://github.com/custom-components/pyscript",
      feed_url: "https://github.com/custom-components/pyscript/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for running native Python scripts and automations directly inside Home Assistant.",
      newest_item_title: "Pyscript 3.1.0 release",
      newest_item_date: "2026-12-29T09:02:39-04:00",
      newest_item_date_ast: "2026-12-29 9:02 AM AST",
      newest_item_date_utc: "2026-12-29T13:02:39+00:00",
      sample_titles: [
        "Pyscript 3.1.0 release",
        "Pyscript 3.0.1 release",
        "Pyscript 3.0.0 release",
        "Pyscript 2.1.1 release",
        "Pyscript 2.1.0 release"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Solcast Solar for HA releases",
      site_url: "https://github.com/BJReplay/ha-solcast-solar",
      feed_url: "https://github.com/BJReplay/ha-solcast-solar/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for solar production forecasting integrated with the Home Assistant Energy Dashboard.",
      newest_item_title: "v4.7.0",
      newest_item_date: "2026-12-04T03:55:05-04:00",
      newest_item_date_ast: "2026-12-04 3:55 AM AST",
      newest_item_date_utc: "2026-12-04T07:55:05+00:00",
      sample_titles: [
        "v4.7.0",
        "v4.6.4",
        "v4.6.3",
        "v4.6.2",
        "v4.6.1"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Predbat releases",
      site_url: "https://github.com/springfall2008/batpred",
      feed_url: "https://github.com/springfall2008/batpred/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for automated home-battery, heat-pump, and EV tariff optimization in Home Assistant.",
      newest_item_title: "Modern web interface by default; chargers of different makes together; AlphaESS and Hanchu discovery",
      newest_item_date: "2026-12-27T06:02:15-04:00",
      newest_item_date_ast: "2026-12-27 6:02 AM AST",
      newest_item_date_utc: "2026-12-27T10:02:15+00:00",
      sample_titles: [
        "Modern web interface by default; chargers of different makes together; AlphaESS and Hanchu discovery",
        "EDF free Christmas electricity priced at 0p; heat pump load forecast; GivTCP EMS control; Christmas decorations",
        "Site import limit for battery and car charging; spot rate sensors; Solar & Weather card and phone-friendly plan",
        "Sigenergy Cloud and Solis RC hold the battery for the car; Gateway keeps control when an AIO drops; stale import rates cleared",
        "GE Cloud partner connections back off GivEnergy's rate limit; Octopus Power Down events valued; Sunsynk, Sigenergy and Teslemetry through discovery"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Matter-Smarthome.de (English)",
      site_url: "https://matter-smarthome.de/en/",
      feed_url: "https://matter-smarthome.de/en/feed/",
      category: "Matter & Thread",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Dedicated English-language coverage of Matter device rollouts, Thread border routers, and firmware updates like Thread on Shelly Gen4.",
      newest_item_title: "Shelly: Beta Software Brings Thread to Gen4 Devices",
      newest_item_date: "2026-12-23T17:57:40-04:00",
      newest_item_date_ast: "2026-12-23 5:57 PM AST",
      newest_item_date_utc: "2026-12-23T21:57:40+00:00",
      sample_titles: [
        "Shelly: Beta Software Brings Thread to Gen4 Devices",
        "Local by Design: How Matter Contributes to Digital Resilience",
        "Hager Makes Matter the Connectivity Standard in Light Switches",
        "Matter Device Won\u2019t Connect: The Most Common Causes and Solutions",
        "Aliro Comes to Google. And Nuki Is Ready."
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false
    },
    {
      name: "AppleHome Authority",
      site_url: "https://www.applehomeauthority.com/",
      feed_url: "https://www.applehomeauthority.com/feed/",
      category: "Matter & Thread",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Practical reviews, firmware alerts, and Matter/Apple Home compatibility reporting (formerly HomeKit Authority).",
      newest_item_title: "Own a Tapo robot vacuum? You should check its firmware",
      newest_item_date: "2026-12-28T09:59:15-04:00",
      newest_item_date_ast: "2026-12-28 9:59 AM AST",
      newest_item_date_utc: "2026-12-28T13:59:15+00:00",
      sample_titles: [
        "Own a Tapo robot vacuum? You should check its firmware",
        "LG Indoor Cam Review: A Camera Designed Around Apple Home",
        "IKEA releases firmware update to address issues with its Matter radiator thermostat",
        "IKEA\u2019s \xA315 Matter driver bring your cabinet lights into Apple Home",
        "Eufy S4 Video Doorbell Review: Brilliant Hardware, Limited by Apple Home"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false
    },
    {
      name: "9to5Mac: Matter",
      site_url: "https://9to5mac.com/guides/matter/",
      feed_url: "https://9to5mac.com/guides/matter/feed/",
      category: "Matter & Thread",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Focused Matter tag feed covering Matter spec updates, thermostats, lighting, and Apple Home interoperability.",
      newest_item_title: "Two of Apple Home\u2019s smartest features are coming to a $130 thermostat",
      newest_item_date: "2026-12-18T11:04:30-04:00",
      newest_item_date_ast: "2026-12-18 11:04 AM AST",
      newest_item_date_utc: "2026-12-18T15:04:30+00:00",
      sample_titles: [
        "Two of Apple Home\u2019s smartest features are coming to a $130 thermostat",
        "Matter 1.6 and Product Security 1.1 officially announced, here\u2019s what\u2019s new",
        "Govee TV Backlight 3 brings cinema-grade reactive lighting with Matter support",
        "Ikea smart home failings point to a major problem with Matter",
        "Matter 1.5 adds security cameras and much more for the first time"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false
    },
    {
      name: "9to5Google: Google Home",
      site_url: "https://9to5google.com/guides/google-home/",
      feed_url: "https://9to5google.com/guides/google-home/feed/",
      category: "Matter & Thread",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Dedicated Google Home section tracking Google's Matter/Thread border routers, Nest cameras, and automation changes.",
      newest_item_title: "Google Home update brings big Automations upgrade, Nest Cam video improvements",
      newest_item_date: "2026-12-21T15:15:00-04:00",
      newest_item_date_ast: "2026-12-21 3:15 PM AST",
      newest_item_date_utc: "2026-12-21T19:15:00+00:00",
      sample_titles: [
        "Google Home update brings big Automations upgrade, Nest Cam video improvements",
        "Gemini for Home adding concise responses, more visual Nest Hub answers, & Santa",
        "Gemini fatigue is real; a year later, chatting with Google Home devices has become a whole chore",
        "New Google Home update fixes \u2018Live video unavailable\u2019 errors, lets Gemini remember your dog\u2019s name",
        "Google Home app prepares upgrade for Favorites page with more tile customization"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false
    },
    {
      name: "CNX Software: Matter",
      site_url: "https://www.cnx-software.com/tag/matter/",
      feed_url: "https://www.cnx-software.com/tag/matter/feed/",
      category: "Matter & Thread",
      format: "rss",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Hardware-level coverage of new Matter-compatible hubs, sensors, and ESP32/Thread smart-home modules.",
      newest_item_title: "GeoShake T1 Pro earthquake monitoring sensor features a 4.5 Hz geophone, 32-bit ADC, WiFi 6, and PoE",
      newest_item_date: "2026-12-13T20:00:54-04:00",
      newest_item_date_ast: "2026-12-13 8:00 PM AST",
      newest_item_date_utc: "2026-12-14T00:00:54+00:00",
      sample_titles: [
        "GeoShake T1 Pro earthquake monitoring sensor features a 4.5 Hz geophone, 32-bit ADC, WiFi 6, and PoE",
        "Waveshare ESP32-S31-Touch-LCD-4.3C \u2013 An ESP32-S31 4.3-inch display devkit with optional DIN rail case",
        "SwitchBot Hub 4 Smart Home controller supports Matter 1.3, Hello Kata voice control, over 101,000 infrared devices",
        "Waveshare ESP32-S31-Zero \u2013 A tiny ESP32-S31 board with up to 32MB PSRAM, 32MB SPI flash",
        "NXP MCX W70 and KW43 wireless MCUs support Bluetooth Channel Sounding for IoT and automotive applications"
      ],
      http_status: 200,
      notes: "Hardware launch and industry coverage; deprioritized.",
      cors_browser_fetch: false
    },
    {
      name: "Smart Home Insider Podcast",
      site_url: "https://smarthomeinsider.com/",
      feed_url: "https://feeds.transistor.fm/homekit",
      category: "Matter & Thread",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Weekly smart-home podcast covering Matter, Thread, Apple Home, and cross-platform Home Assistant gear reviews.",
      newest_item_title: "The 2026 Smart Home Awards: The Best Gadgets of the Year",
      newest_item_date: "2026-12-28T04:00:00-04:00",
      newest_item_date_ast: "2026-12-28 4:00 AM AST",
      newest_item_date_utc: "2026-12-28T08:00:00+00:00",
      sample_titles: [
        "The 2026 Smart Home Awards: The Best Gadgets of the Year",
        "One-Week Apple Home Collection Review with Jen Tuohy",
        "Apple HomeView After One Month, Hue Cameras Get Apple Home, and tvOS 27.3",
        "Smart Pet Monitoring, Home Assistant Update, & HomeView Delays with Jason Snell",
        "A Smarter Holiday Home & the 2026 Smart Home Gift Guide!"
      ],
      http_status: 200,
      notes: "Feed response was 3,469,328 bytes, above the worker's 800,000-byte read limit; check that truncated XML still parses.",
      cors_browser_fetch: true
    },
    {
      name: "Home Assistant Community: Matter/Thread",
      site_url: "https://community.home-assistant.io/c/configuration/matter-thread/59",
      feed_url: "https://community.home-assistant.io/c/configuration/matter-thread/59.rss",
      category: "Matter & Thread",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "Real-world troubleshooting for pairing Matter devices, Thread border routers, and multi-admin setups in Home Assistant.",
      newest_item_title: "Matter device Aqara P2 door contact keeps going unavailable",
      newest_item_date: "2026-12-28T08:22:15-04:00",
      newest_item_date_ast: "2026-12-28 8:22 AM AST",
      newest_item_date_utc: "2026-12-28T12:22:15+00:00",
      sample_titles: [
        "Matter device Aqara P2 door contact keeps going unavailable",
        "Is there a use case for the Unifi Thread Integration?",
        "Ultraloq Thread Over Matter",
        "Newbie SMLight Ultima 3 thread set-up issue",
        "HomeKit Devices and Matter devices unaviable"
      ],
      http_status: 200,
      notes: "Forum feed; includes support discussions.",
      cors_browser_fetch: false
    },
    {
      name: "YouTube: Shane Whatley",
      site_url: "https://www.youtube.com/@ShaneCreates",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCVYd9HVKN-LeYNM_wc1P2HA",
      category: "Matter & Thread",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Practical Apple Home, Matter, and Thread device reviews, setup walkthroughs, and smart-home livestreams.",
      newest_item_title: "Smart Home Tech 2026 - Year in Review (Last Live Stream of 2026!)",
      newest_item_date: "2026-12-29T21:18:10-04:00",
      newest_item_date_ast: "2026-12-29 9:18 PM AST",
      newest_item_date_utc: "2026-12-30T01:18:10+00:00",
      sample_titles: [
        "Smart Home Tech 2026 - Year in Review (Last Live Stream of 2026!)",
        "New Siri vs Old Siri on HomePod mini 2 (Tested in My Smart Home)",
        "Apple Home Collection: LG Indoor Cam",
        "1,600 Lumens for $16?! This Smart Bulb Is BRIGHT!",
        "Unboxing This Massive Digital Picture Frame (SwitchBot Art Frame 2)"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: Eric Welander",
      site_url: "https://www.youtube.com/@EricWelander",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCAPeu_wnvIB5AkQ-xnkLOJA",
      category: "Matter & Thread",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Hands-on testing of Matter/Thread accessories, wall-mounted smart displays, and Apple Home-to-Home Assistant workflows.",
      newest_item_title: "Govee sent me a box for the holidays. Let's see what's inside! It's actually a lamp I've wanted for",
      newest_item_date: "2026-12-24T10:02:30-04:00",
      newest_item_date_ast: "2026-12-24 10:02 AM AST",
      newest_item_date_utc: "2026-12-24T14:02:30+00:00",
      sample_titles: [
        "Govee sent me a box for the holidays. Let's see what's inside! It's actually a lamp I've wanted for",
        "Homey Portal is here! Let's unwrap this package I got from Homey and see what's inside.",
        "Avoid these MISTAKES while wall mounting Apple HomeView",
        "Apple Home News: HomeView 27.3 & New LG Cameras",
        "Meta Muse Charm, Apple HomeView, and UniFi Protect"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: Modern Day Tech",
      site_url: "https://www.youtube.com/@ModernDayTech",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UC7HgtDweBhkleTOjNo_w8sQ",
      category: "Matter & Thread",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Real-world home tech reviews covering Apple Home displays, Matter gear, and outdoor smart appliances.",
      newest_item_title: "Full-Size HomeView + Articulating Arm = Genius!",
      newest_item_date: "2026-12-02T13:58:29-04:00",
      newest_item_date_ast: "2026-12-02 1:58 PM AST",
      newest_item_date_utc: "2026-12-02T17:58:29+00:00",
      sample_titles: [
        "Full-Size HomeView + Articulating Arm = Genius!",
        "This SOLVES Smart Mowers\u2019 BIGGEST PROBLEM! - Navimow X430 & MOWGATE",
        'Best Pool Vacuum for Inground Pools 2026 - "PREMIUM" Showdown',
        "Schlage Sense Pro - Just Walk Up & Magic Happens!",
        "Schlage Sense Pro with UWB for Apple Home"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: 6 Months Later",
      site_url: "https://www.youtube.com/@6MonthsLater",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCJOl2JvledP26K2OQ_HLgnQ",
      category: "Matter & Thread",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Long-term follow-up reviews of smart speakers, displays, and Matter/Thread hubs after months of daily household use.",
      newest_item_title: "Google Home Speaker Review - 6 Months Later",
      newest_item_date: "2026-12-26T13:09:26-04:00",
      newest_item_date_ast: "2026-12-26 1:09 PM AST",
      newest_item_date_utc: "2026-12-26T17:09:26+00:00",
      sample_titles: [
        "Google Home Speaker Review - 6 Months Later",
        "reMarkable Paper Pure Review - 6 Months Later",
        "Apple HomeView vs. Google Nest Hub - Which is Better?",
        "Google Fitbit Air Review - 6 Months Later",
        "iPhone Duo vs. 18 Pro Max - Which Should You Buy?"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "Matterbridge releases",
      site_url: "https://github.com/Luligu/matterbridge",
      feed_url: "https://github.com/Luligu/matterbridge/releases.atom",
      category: "Matter & Thread",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for the popular Matter bridge that exposes Home Assistant and non-Matter devices to any Matter controller.",
      newest_item_title: "Release 3.11.9",
      newest_item_date: "2026-12-25T05:47:21-04:00",
      newest_item_date_ast: "2026-12-25 5:47 AM AST",
      newest_item_date_utc: "2026-12-25T09:47:21+00:00",
      sample_titles: [
        "Release 3.11.9",
        "Release 3.11.8",
        "Release 3.11.7",
        "Release 3.11.6",
        "Release 3.11.5"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Homebridge releases",
      site_url: "https://github.com/homebridge/homebridge",
      feed_url: "https://github.com/homebridge/homebridge/releases.atom",
      category: "Matter & Thread",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for the open-source Apple Home bridge frequently run alongside Home Assistant.",
      newest_item_title: "v2.6.0",
      newest_item_date: "2026-12-20T15:05:35-04:00",
      newest_item_date_ast: "2026-12-20 3:05 PM AST",
      newest_item_date_utc: "2026-12-20T19:05:35+00:00",
      sample_titles: [
        "v2.6.0",
        "v2.5.1",
        "v2.5.0",
        "v2.4.0",
        "v2.3.1"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "matter.js releases",
      site_url: "https://github.com/matter-js/matter.js",
      feed_url: "https://github.com/matter-js/matter.js/releases.atom",
      category: "Matter & Thread",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Release feed for the TypeScript Matter protocol stack powering Matterbridge and Home Assistant's next-gen Matter tooling.",
      newest_item_title: "Release v0.18.3-alpha.0-20261229-e4e7d8668",
      newest_item_date: "2026-12-29T02:42:33-04:00",
      newest_item_date_ast: "2026-12-29 2:42 AM AST",
      newest_item_date_utc: "2026-12-29T06:42:33+00:00",
      sample_titles: [
        "Release v0.18.3-alpha.0-20261229-e4e7d8668",
        "Release v0.18.3-alpha.0-20261225-aa30e9fa9",
        "Release v0.18.3-alpha.0-20261224-d94c6e287",
        "Release v0.18.3-alpha.0-20261222-a578448a4",
        "Release v0.18.3-alpha.0-20261215-3f8a2d1ca"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "OpenThread releases",
      site_url: "https://github.com/openthread/openthread",
      feed_url: "https://github.com/openthread/openthread/releases.atom",
      category: "Matter & Thread",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Monthly releases of the open-source Thread networking stack used by ESP32 and Home Assistant Thread adapters.",
      newest_item_title: "OpenThread v2026.12.0",
      newest_item_date: "2026-11-30T20:31:09-04:00",
      newest_item_date_ast: "2026-11-30 8:31 PM AST",
      newest_item_date_utc: "2026-12-01T00:31:09+00:00",
      sample_titles: [
        "OpenThread v2026.12.0",
        "OpenThread v2026.11.0",
        "OpenThread v2026.10.0",
        "OpenThread v2026.09.0",
        "OpenThread v2026.08.0"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf. Feed response was 957,585 bytes, above the worker's 800,000-byte read limit; check that truncated XML still parses.",
      cors_browser_fetch: false
    },
    {
      name: "OpenThread Border Router releases",
      site_url: "https://github.com/openthread/ot-br-posix",
      feed_url: "https://github.com/openthread/ot-br-posix/releases.atom",
      category: "Matter & Thread",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Monthly releases of the OpenThread Border Router software running inside Home Assistant's Thread add-on.",
      newest_item_title: "OpenThread Border Router v2026.12.0",
      newest_item_date: "2026-11-30T20:43:42-04:00",
      newest_item_date_ast: "2026-11-30 8:43 PM AST",
      newest_item_date_utc: "2026-12-01T00:43:42+00:00",
      sample_titles: [
        "OpenThread Border Router v2026.12.0",
        "OpenThread Border Router v2026.11.0",
        "OpenThread Border Router v2026.10.0",
        "OpenThread Border Router v2026.09.0",
        "OpenThread Border Router v2026.08.0"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "J-Rat Tech Works",
      site_url: "https://jrattechworks.com/",
      feed_url: "https://jrattechworks.com/feed/",
      category: "ESPHome & DIY",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "Practical step-by-step ESP32 and Home Assistant DIY builds, including Wi-Fi motion sensing and USB UPS monitoring.",
      newest_item_title: "How to Detect Motion Using Wi-Fi With an ESP32 and Home Assistant",
      newest_item_date: "2026-12-25T19:40:00-04:00",
      newest_item_date_ast: "2026-12-25 7:40 PM AST",
      newest_item_date_utc: "2026-12-25T23:40:00+00:00",
      sample_titles: [
        "How to Detect Motion Using Wi-Fi With an ESP32 and Home Assistant",
        "Monitor a USB UPS Over Wi-Fi With an ESP32 and Home Assistant",
        "How to Turn an ESP32 Into a Wi-Fi Extender (ESP32 NAT Router)",
        "How to Turn an ESP32-S3 Into a USB Wi-Fi Adapter",
        "Best E-Paper Displays for Home Assistant Dashboards in 2027"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false
    },
    {
      name: "Scargill's Tech Blog",
      site_url: "https://tech.scargill.net/",
      feed_url: "https://tech.scargill.net/feed/",
      category: "ESPHome & DIY",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Veteran DIY smart-home tinkerer testing ESP32 touchscreens, e-paper displays, ESPHome/Tasmota gear, and local controllers.",
      newest_item_title: "The Christmas 2026 Round-up",
      newest_item_date: "2026-12-20T05:28:38-04:00",
      newest_item_date_ast: "2026-12-20 5:28 AM AST",
      newest_item_date_utc: "2026-12-20T09:28:38+00:00",
      sample_titles: [
        "The Christmas 2026 Round-up",
        "Seeed Studio reTerminal E1002 Colour Paperwhite",
        "Open Nextion Genius Series 1.28\u2033 Round Display",
        "IoTorero Door Sensor, Temperature, Humidity \u2013 Revisit",
        "Today\u2019s Mailbag \u2013 EBL Batteries and More"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false
    },
    {
      name: "CNX Software: ESP32",
      site_url: "https://www.cnx-software.com/news/esp32/",
      feed_url: "https://www.cnx-software.com/news/esp32/feed/",
      category: "ESPHome & DIY",
      format: "rss",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Dedicated ESP32 category feed covering new ESP32-S3/C6/P4 wall panels, boards, and Wi-Fi HaLow/DIY sensor hardware.",
      newest_item_title: "Run Windows 95, FreeDOS, DOS Games, and more on ESP32-P4-PC board with ESPC386 x86 emulator",
      newest_item_date: "2026-12-30T03:37:57-04:00",
      newest_item_date_ast: "2026-12-30 3:37 AM AST",
      newest_item_date_utc: "2026-12-30T07:37:57+00:00",
      sample_titles: [
        "Run Windows 95, FreeDOS, DOS Games, and more on ESP32-P4-PC board with ESPC386 x86 emulator",
        "Open-source Wi-Fi HaLow router firmware targets Heltec RC32-68 and XIAO ESP32S3 platforms",
        "Wireless-Tag WT32S31-86S \u2013 An 86-type Smart Home control panel with ESP32-S31, 3.95-inch touchscreen, PoE, and RS485",
        "VIEWE DeskNob \u2013 A $50 ESP32-S31 smart rotary knob with a 2.1-inch touchscreen, Wi-Fi 6, Zigbee, and Thread",
        "LILYGO T-Deck Max \u2013 A BlackBerry-like handheld with ESP32-S3, LoRa, e-paper touchscreen, and 4G LTE support"
      ],
      http_status: 200,
      notes: "Hardware launch and industry coverage; deprioritized.",
      cors_browser_fetch: false
    },
    {
      name: "Hackaday: ESP32",
      site_url: "https://hackaday.com/tag/esp32/",
      feed_url: "https://hackaday.com/tag/esp32/feed/",
      category: "ESPHome & DIY",
      format: "rss",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Tag-filtered feed of imaginative DIY ESP32 builds, e-ink displays, and custom sensors.",
      newest_item_title: "A Muon was Detected to Ring This Bell",
      newest_item_date: "2026-12-29T08:00:56-04:00",
      newest_item_date_ast: "2026-12-29 8:00 AM AST",
      newest_item_date_utc: "2026-12-29T12:00:56+00:00",
      sample_titles: [
        "A Muon was Detected to Ring This Bell",
        "The Cube Collective Is Listening",
        "It\u2019s a Christmas E-ink Bauble Miracle!",
        "A Singing Fruit Fly",
        "I Cast A Very Small Lightning Bolt"
      ],
      http_status: 200,
      notes: "Hack and project write-ups; deprioritized.",
      cors_browser_fetch: false
    },
    {
      name: "Raspberry Pi News",
      site_url: "https://www.raspberrypi.com/news/",
      feed_url: "https://www.raspberrypi.com/news/feed/",
      category: "ESPHome & DIY",
      format: "rss",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Official Raspberry Pi and Pico hardware announcements, starter guides, and DIY home projects.",
      newest_item_title: "Unwrapped a Raspberry Pi? Here\u2019s what to do in your first hour, week, and beyond",
      newest_item_date: "2026-12-24T20:03:49-04:00",
      newest_item_date_ast: "2026-12-24 8:03 PM AST",
      newest_item_date_utc: "2026-12-25T00:03:49+00:00",
      sample_titles: [
        "Unwrapped a Raspberry Pi? Here\u2019s what to do in your first hour, week, and beyond",
        "Raspberry Pi Pico relay choir",
        "Powered by Raspberry Pi \u2013 a distinctive badge of quality",
        "Make a Raspberry Pi-powered cyberdeck",
        "Reducing Raspberry Pi\u2019s carbon footprint with the right low-power modes"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false
    },
    {
      name: "Home Assistant Community: ESPHome",
      site_url: "https://community.home-assistant.io/c/esphome/36",
      feed_url: "https://community.home-assistant.io/c/esphome/36.rss",
      category: "ESPHome & DIY",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Active forum feed for ESPHome YAML solutions, LVGL wall panels, alarm retrofits, and DIY sensor wiring.",
      newest_item_title: "A wall touchscreen for Honeywell Vista-20P alarm panels with ESPHome, LVGL and an ESP32-P4",
      newest_item_date: "2026-12-29T16:42:33-04:00",
      newest_item_date_ast: "2026-12-29 4:42 PM AST",
      newest_item_date_utc: "2026-12-29T20:42:33+00:00",
      sample_titles: [
        "A wall touchscreen for Honeywell Vista-20P alarm panels with ESPHome, LVGL and an ESP32-P4",
        "Latching relays in ESPHome: keeping the saved state and the contacts in agreement (IoTextra Octal3 and Relay)",
        "ADC Issues on a D1 Mini",
        "Bestway, 4 Wire v01/v02, ESPHome Local Control",
        "What ready made component can I use to dim 31V Christmas lights?"
      ],
      http_status: 200,
      notes: "Forum feed; includes support discussions.",
      cors_browser_fetch: false
    },
    {
      name: "Apollo Automation Forum",
      site_url: "https://forum.apolloautomation.com/",
      feed_url: "https://forum.apolloautomation.com/latest.rss",
      category: "ESPHome & DIY",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Community support and firmware tweaks for Apollo's popular Made-for-ESPHome mmWave, air-quality, and multisensor modules.",
      newest_item_title: "In my AIR-1 gas sensor don't send gas values anymore",
      newest_item_date: "2026-11-10T17:51:31-04:00",
      newest_item_date_ast: "2026-11-10 5:51 PM AST",
      newest_item_date_utc: "2026-11-10T21:51:31+00:00",
      sample_titles: [
        "In my AIR-1 gas sensor don't send gas values anymore",
        "Turning my dumb mistake into a learning opportunity",
        "[request] enable mailing list mode",
        "Connection from Home Assistant keeps failing",
        "ESPHome Starter Kit LED Module Showcase"
      ],
      http_status: 200,
      notes: "Forum feed; includes support discussions.",
      cors_browser_fetch: false
    },
    {
      name: "YouTube: ResinChem Tech",
      site_url: "https://www.youtube.com/@ResinChemTech",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UC3VW-yo-88jkrWYbyHBxYUg",
      category: "ESPHome & DIY",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "Clear DIY ESPHome, WLED, and ESP32 sensor build guides with full schematics and Home Assistant YAML (same creator as resinchemtech.blogspot.com).",
      newest_item_title: "DIY Electronics Cables & Connectors: A Beginner's Guide",
      newest_item_date: "2026-12-19T09:00:08-04:00",
      newest_item_date_ast: "2026-12-19 9:00 AM AST",
      newest_item_date_utc: "2026-12-19T13:00:08+00:00",
      sample_titles: [
        "DIY Electronics Cables & Connectors: A Beginner's Guide",
        "More Than a Clock: ESP32-based Reminder Board, Scoreboard & Timer",
        "Resinchem Tech Mailbag #1",
        "Home Assistant 101: Understanding YAML",
        "ESP32 Parking Assistant Overhaul: Now Works WITHOUT Wi-Fi!"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: DrZzs",
      site_url: "https://www.youtube.com/@DrZzs",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UC7G4tLa4Kt6A9e3hJ-HO8ng",
      category: "ESPHome & DIY",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Long-running DIY smart-home channel focused on WLED permanent lighting, ESPHome projects, and local Home Assistant builds.",
      newest_item_title: "Christmas Update!",
      newest_item_date: "2026-12-21T06:15:01-04:00",
      newest_item_date_ast: "2026-12-21 6:15 AM AST",
      newest_item_date_utc: "2026-12-21T10:15:01+00:00",
      sample_titles: [
        "Christmas Update!",
        "First kit I\u2019ve seen that adds WLED",
        "EV Bug engine bay",
        "Measure twice cut once",
        "It died, we rebuilt it - DIY LED Sphere Reborn!"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: Intermittent Technology (Quindor)",
      site_url: "https://www.youtube.com/@IntermitTech",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCv7UOhZ2XuPwm9SN5oJsCjA",
      category: "ESPHome & DIY",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Deep technical testing of addressable LEDs, QuinLED ESP32 controllers, WLED power injection, and DIY smart lighting.",
      newest_item_title: "Intermit.Tech #166 - Testing Christmas strings, can we PWM dim them?",
      newest_item_date: "2026-12-18T19:37:12-04:00",
      newest_item_date_ast: "2026-12-18 7:37 PM AST",
      newest_item_date_utc: "2026-12-18T23:37:12+00:00",
      sample_titles: [
        "Intermit.Tech #166 - Testing Christmas strings, can we PWM dim them?",
        "Intermit.Tech #165 - Can AI improve my Bench/Lab PC programs/tooling even more?!",
        "Intermit.Tech #164 - Can AI improve my Bench/Lab PC programs/tooling?",
        "\u{1F4A1}QuinLED\u{1F4A1} Dig-Octa Brainboard-32-8L v4: fully redesigned and available now!",
        "Dig-Uno v4 and Dig-Quad v4 are better then ever, availble now!"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: Volos Projects",
      site_url: "https://www.youtube.com/@VolosProjects",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCit2rVgOvhyuAD-VH5H_IHg",
      category: "ESPHome & DIY",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Practical showcases of ESP32-S3 and ESP32-P4 touchscreen displays and compact DIY control panels.",
      newest_item_title: "V OS Comes to ESP32-P4 (M5Stack Tab5)",
      newest_item_date: "2026-12-26T11:09:37-04:00",
      newest_item_date_ast: "2026-12-26 11:09 AM AST",
      newest_item_date_utc: "2026-12-26T15:09:37+00:00",
      sample_titles: [
        "V OS Comes to ESP32-P4 (M5Stack Tab5)",
        "Can Your Smartwatch Do This? #shorts #esp32 #smartwatch #diy #retro",
        "V OS 1.1 for ESP32-S3: What's New?",
        "This ESP32 Runs a Full Desktop OS #tech #esp32 ##ESP32 #Shorts #Maker #Electronics #DIY",
        "V OS: A Desktop Operating System for ESP32-S3"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "Tasmota releases",
      site_url: "https://github.com/arendst/Tasmota",
      feed_url: "https://github.com/arendst/Tasmota/releases.atom",
      category: "ESPHome & DIY",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Official firmware releases for Tasmota, the staple open-source firmware for local-control smart plugs, relays, and switches.",
      newest_item_title: "Tasmota v16.1.0 Tim",
      newest_item_date: "2026-12-20T08:08:08-04:00",
      newest_item_date_ast: "2026-12-20 8:08 AM AST",
      newest_item_date_utc: "2026-12-20T12:08:08+00:00",
      sample_titles: [
        "Tasmota v16.1.0 Tim",
        "Tasmota v16.0.0 Theo",
        "Tasmota v15.6.0 Sylvie",
        "Tasmota v15.5.0 Sylvan",
        "Tasmota v15.4.0 Sybil"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "WLED releases",
      site_url: "https://github.com/wled/WLED",
      feed_url: "https://github.com/wled/WLED/releases.atom",
      category: "ESPHome & DIY",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Firmware releases for WLED, the Open Home Foundation's premier local controller for addressable LED strips.",
      newest_item_title: "Development Nightly (unstable) Build 20261229",
      newest_item_date: "2026-12-28T22:33:19-04:00",
      newest_item_date_ast: "2026-12-28 10:33 PM AST",
      newest_item_date_utc: "2026-12-29T02:33:19+00:00",
      sample_titles: [
        "Development Nightly (unstable) Build 20261229",
        "v16.1.0",
        "v16.1.0-rc1",
        "v16.0.1",
        "v16.0.0"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "ESPresense releases",
      site_url: "https://github.com/ESPresense/ESPresense",
      feed_url: "https://github.com/ESPresense/ESPresense/releases.atom",
      category: "ESPHome & DIY",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Firmware releases for ESP32-based room-level Bluetooth presence detection integrated with Home Assistant.",
      newest_item_title: "v5.0.1",
      newest_item_date: "2026-12-09T23:01:50-04:00",
      newest_item_date_ast: "2026-12-09 11:01 PM AST",
      newest_item_date_utc: "2026-12-10T03:01:50+00:00",
      sample_titles: [
        "v5.0.1",
        "v5.0.0",
        "v5.0.0b10",
        "v5.0.0b9",
        "v5.0.0b8"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Everything Presence Lite releases",
      site_url: "https://github.com/EverythingSmartHome/everything-presence-lite",
      feed_url: "https://github.com/EverythingSmartHome/everything-presence-lite/releases.atom",
      category: "ESPHome & DIY",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "ESPHome firmware releases for the widely used Everything Presence Lite mmWave multi-zone sensor.",
      newest_item_title: "v1.6.0",
      newest_item_date: "2026-12-22T05:25:02-04:00",
      newest_item_date_ast: "2026-12-22 5:25 AM AST",
      newest_item_date_utc: "2026-12-22T09:25:02+00:00",
      sample_titles: [
        "v1.6.0",
        "v1.5.1",
        "v1.5.0",
        "v1.4.5",
        "v1.4.4"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "OpenMQTTGateway releases",
      site_url: "https://github.com/1technophile/OpenMQTTGateway",
      feed_url: "https://github.com/1technophile/OpenMQTTGateway/releases.atom",
      category: "ESPHome & DIY",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for bridging 433MHz RF, BLE, IR, and LoRa sensors into Home Assistant via ESP32 gateways.",
      newest_item_title: "OpenMQTTGateway v1.9.1",
      newest_item_date: "2026-11-10T07:44:17-04:00",
      newest_item_date_ast: "2026-11-10 7:44 AM AST",
      newest_item_date_utc: "2026-11-10T11:44:17+00:00",
      sample_titles: [
        "OpenMQTTGateway v1.9.1",
        "OpenMQTTGateway v1.9.0",
        "OpenMQTTGateway v1.8.1",
        "OpenMQTTGateway v1.8.0",
        "OpenMQTTGateway v1.7.0"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "ESPHome Web Tools releases",
      site_url: "https://github.com/esphome/esp-web-tools",
      feed_url: "https://github.com/esphome/esp-web-tools/releases.atom",
      category: "ESPHome & DIY",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Updates to the browser-based ESP32/ESPHome flasher used across DIY smart-home projects.",
      newest_item_title: "10.5.2",
      newest_item_date: "2026-11-12T14:09:54-04:00",
      newest_item_date_ast: "2026-11-12 2:09 PM AST",
      newest_item_date_utc: "2026-11-12T18:09:54+00:00",
      sample_titles: [
        "10.5.2",
        "10.5.1",
        "10.5.0",
        "10.4.0",
        "10.3.0"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Home Network Guy",
      site_url: "https://homenetworkguy.com/",
      feed_url: "https://homenetworkguy.com/index.xml",
      category: "OpenWrt & networking",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "Exceptional step-by-step guides on OPNsense, isolated IoT VLANs for Home Assistant/Matter, and NUT automatic UPS shutdowns.",
      newest_item_title: "Pair Matter Devices on an Isolated IoT Network with Home Assistant and a Bluetooth Proxy",
      newest_item_date: "2026-12-08T01:00:00-04:00",
      newest_item_date_ast: "2026-12-08 1:00 AM AST",
      newest_item_date_utc: "2026-12-08T05:00:00+00:00",
      sample_titles: [
        "Pair Matter Devices on an Isolated IoT Network with Home Assistant and a Bluetooth Proxy",
        "Fix Ubuntu Chrony Time Sync When Using OPNsense NTP Redirection",
        "Configure NUT for Automatic UPS Shutdowns on Linux with the OUPES UPS1200",
        "How I Am Keeping This Website Accurate and Up to Date With Help From AI",
        "Setting Up the Meross/Refoss EM16P Energy Monitor with Home Assistant"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: true
    },
    {
      name: "Dong Knows Tech",
      site_url: "https://dongknows.com/",
      feed_url: "https://dongknows.com/feed/",
      category: "OpenWrt & networking",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "Independent, plain-language Wi-Fi 6E/7 router reviews, mesh buying advice, and home networking explainers.",
      newest_item_title: "Automated Frequency Coordination (AFC), Explained: Understanding 6GHz Wi-Fi\u2019s Range-Extending Feature",
      newest_item_date: "2026-12-22T18:23:02-04:00",
      newest_item_date_ast: "2026-12-22 6:23 PM AST",
      newest_item_date_utc: "2026-12-22T22:23:02+00:00",
      sample_titles: [
        "Automated Frequency Coordination (AFC), Explained: Understanding 6GHz Wi-Fi\u2019s Range-Extending Feature",
        "Best Routers For 2027: The Top Five That Keep You Ahead",
        "TP-Link Systems Is Now Arqorem: What\u2019s The Deal?",
        "Samsung Portable SSD P7 Wanderer Preview: Convenient Mobile Storage",
        "Ubiquiti Unveils UniFi Remote and PoE-Powered KVM: Secure Remote Access and Control Within the UniFi Ecosystem"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false
    },
    {
      name: "LazyAdmin: Home Network",
      site_url: "https://lazyadmin.nl/home-network/",
      feed_url: "https://lazyadmin.nl/category/home-network/feed/",
      category: "OpenWrt & networking",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Category-filtered home networking guides covering VLAN fundamentals, UniFi gear, and local network optimization.",
      newest_item_title: "Keystone \u2013 Turn Any Computer Into a UniFi AI Key",
      newest_item_date: "2026-12-18T09:59:53-04:00",
      newest_item_date_ast: "2026-12-18 9:59 AM AST",
      newest_item_date_utc: "2026-12-18T13:59:53+00:00",
      sample_titles: [
        "Keystone \u2013 Turn Any Computer Into a UniFi AI Key",
        "UniFi Remote \u2013 Free Remote Desktop and a $199 KVM",
        "VLAN Explained \u2013 How VLANs Actually Work",
        "Omada Fusion Pro 2.5G Review",
        "Omada Guard Review and Setup Guide"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false
    },
    {
      name: "Pi-hole Blog",
      site_url: "https://pi-hole.net/blog/",
      feed_url: "https://pi-hole.net/feed/",
      category: "OpenWrt & networking",
      format: "rss",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Official release summaries and guides for Pi-hole local network DNS filtering (covers Core, FTL, Web, and Docker updates).",
      newest_item_title: "Pi-hole FTL v6.9.1, Core v6.7, Web v6.6.2 and Docker 2026.12.0 released",
      newest_item_date: "2026-12-20T12:23:37-04:00",
      newest_item_date_ast: "2026-12-20 12:23 PM AST",
      newest_item_date_utc: "2026-12-20T16:23:37+00:00",
      sample_titles: [
        "Pi-hole FTL v6.9.1, Core v6.7, Web v6.6.2 and Docker 2026.12.0 released",
        "Pi-hole FTL v6.9 and Core v6.6 released",
        "Pi-hole FTL v6.8, Web v6.6.1 and Core v6.5 released",
        "Pi-hole FTL v6.7, Web v6.6 and Core v6.4.3 Released!",
        "Pi-hole FTL v6.6.1 and Core v6.4.2 Released!"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false
    },
    {
      name: "ServeTheHome: Networking",
      site_url: "https://www.servethehome.com/category/networking/",
      feed_url: "https://www.servethehome.com/category/networking/feed/",
      category: "OpenWrt & networking",
      format: "rss",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Category-filtered hardware reviews of 2.5GbE/10GbE switches, PoE gear, and compact firewall appliances.",
      newest_item_title: "Fortinet FortiGate FG-30G Review A Lower Cost Firewall",
      newest_item_date: "2026-12-23T00:00:52-04:00",
      newest_item_date_ast: "2026-12-23 12:00 AM AST",
      newest_item_date_utc: "2026-12-23T04:00:52+00:00",
      sample_titles: [
        "Fortinet FortiGate FG-30G Review A Lower Cost Firewall",
        "Marvell is Now Selling Its Own Active Electrical Cables",
        "Centec ZX530S-24S2CQ Review The Cheap 10G and 100G Switch Option with a Centec Switch Chip",
        "NVIDIA and Lambda Disclose First Production Co-Packaged Optics Cluster\u2026 It is FINALLY real",
        "This is the Meta MetaRoCE Network Adapter"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false
    },
    {
      name: "OpenWrt Forum: Hardware Questions",
      site_url: "https://forum.openwrt.org/c/hardware-questions-and-recommendations/13",
      feed_url: "https://forum.openwrt.org/c/hardware-questions-and-recommendations/13.rss",
      category: "OpenWrt & networking",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Community router buying recommendations and OpenWrt hardware compatibility discussions.",
      newest_item_title: "Update for Xfinity?",
      newest_item_date: "2026-12-29T17:32:20-04:00",
      newest_item_date_ast: "2026-12-29 5:32 PM AST",
      newest_item_date_utc: "2026-12-29T21:32:20+00:00",
      sample_titles: [
        "Update for Xfinity?",
        "GL-MT3600BE what is currently available to replace Glinet stock firmware?",
        "Possibility for obtaining regulatory certifications in other regions for OpenWrt One",
        "Looking for a clean .qcn backup for Quectel EG18-EA (SDX20)",
        "RBR750 Stable Release Firmware when?"
      ],
      http_status: 200,
      notes: "Forum feed; includes support discussions.",
      cors_browser_fetch: false
    },
    {
      name: "OpenWrt Forum: Community Builds & Packages",
      site_url: "https://forum.openwrt.org/c/community-builds-projects-packages/11",
      feed_url: "https://forum.openwrt.org/c/community-builds-projects-packages/11.rss",
      category: "OpenWrt & networking",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Custom OpenWrt builds, mDNS cross-VLAN tools, and community GUI packages for home routers.",
      newest_item_title: "TP-Link TL-WR1502X v1 (Roam 6) \u2014 Experimental RTL8197F Linux 6.18.36 Forward-Port \u2014 La Vuelta Project",
      newest_item_date: "2026-12-30T04:44:07-04:00",
      newest_item_date_ast: "2026-12-30 4:44 AM AST",
      newest_item_date_utc: "2026-12-30T08:44:07+00:00",
      sample_titles: [
        "TP-Link TL-WR1502X v1 (Roam 6) \u2014 Experimental RTL8197F Linux 6.18.36 Forward-Port \u2014 La Vuelta Project",
        "Mdns-gate support thread",
        "Maison -- New Full GUI for OpenWRT Routers",
        "[Unofficial] BPI-RV2 (Siflower SF21H8898) community build with NPU offload \u2014 2026.12.29",
        "[Experimental] TP-Link Archer AX53 (EU) v1 - OpenWrt with Qualcomm NSS offload"
      ],
      http_status: 200,
      notes: "Forum feed; includes support discussions.",
      cors_browser_fetch: false
    },
    {
      name: "OpenWrt Forum: Installing and Using OpenWrt",
      site_url: "https://forum.openwrt.org/c/general/6",
      feed_url: "https://forum.openwrt.org/c/general/6.rss",
      category: "OpenWrt & networking",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "High-volume community troubleshooting for OpenWrt Wi-Fi fixes, flashing, and router configurations.",
      newest_item_title: "Wifi devices cannot connect after reboot",
      newest_item_date: "2026-12-30T01:29:59-04:00",
      newest_item_date_ast: "2026-12-30 1:29 AM AST",
      newest_item_date_utc: "2026-12-30T05:29:59+00:00",
      sample_titles: [
        "Wifi devices cannot connect after reboot",
        "Cudy WBR3000UAX EAEU v1.0: supported first install from stock 2.4.30?",
        "Linksys E5600 boots to OEM firmware whenever I reboot",
        "DoH/DoH3, DoT, DoQ and DNSCrypt with Dnsmasq and dnsproxy - ipv6",
        "I'm confused about roaming: dawn vs usteer vs usteer-ng vs none of them"
      ],
      http_status: 200,
      notes: "Forum feed; includes support discussions.",
      cors_browser_fetch: false
    },
    {
      name: "YouTube: Van Tech Corner",
      site_url: "https://www.youtube.com/@VanTechCorner",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCczXrZ5r1nCMACiaipGqbtw",
      category: "OpenWrt & networking",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Hands-on OpenWrt router builds, PoE switch reviews, and DIY LiFePO4/solar UPS backup systems integrated with Home Assistant.",
      newest_item_title: "The Ultimate Green UPS for Homelabs - Part 3: Home Assistant Solarman Integration (Deye SUN SG06LP1)",
      newest_item_date: "2026-12-08T12:02:48-04:00",
      newest_item_date_ast: "2026-12-08 12:02 PM AST",
      newest_item_date_utc: "2026-12-08T16:02:48+00:00",
      sample_titles: [
        "The Ultimate Green UPS for Homelabs - Part 3: Home Assistant Solarman Integration (Deye SUN SG06LP1)",
        "AURCORE AES4101P Review - Compact 10G & 2.5G PoE+ Layer 3 Switch for Homelab & Enterprise",
        "The Ultimate Green UPS for Homelabs - Part 2: Adding DIY 51.2V LiFePO4 Battery & JK BMS CAN Setup",
        "OpenWrt - Mellanox ConnectX-4 25GbE Network Adapter Review & Test",
        "The Ultimate Green UPS for Homelabs - Part 1: Deye 6kW Hybrid Inverter & Solar Setup"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: Ethernet Blueprint",
      site_url: "https://www.youtube.com/@EthernetBlueprint",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCpJPq3fRtIhp_TDHHX_ZBwQ",
      category: "OpenWrt & networking",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "Practical residential network planning, pre-wire guides, UniFi Protect camera setups, and home Wi-Fi layouts.",
      newest_item_title: "UniFi Protect Setup for Beginners: 3 Ways to Get Online",
      newest_item_date: "2026-12-19T20:46:49-04:00",
      newest_item_date_ast: "2026-12-19 8:46 PM AST",
      newest_item_date_utc: "2026-12-20T00:46:49+00:00",
      sample_titles: [
        "UniFi Protect Setup for Beginners: 3 Ways to Get Online",
        "Join one of my LIVE Full Network Setups",
        "Single Story home with Detached Garage || Before the Drywall: Episode #2",
        "New to UniFi Protect? Watch Before You Buy!",
        "Be the Ultimate Football Party Host - Sync your TVs with Unifi"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: Crosstalk Solutions",
      site_url: "https://www.youtube.com/@CrosstalkSolutions",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCVS6ejD9NLZvjsvhcbiDzjw",
      category: "OpenWrt & networking",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Clear tutorials on UniFi VLANs, Pi-hole setup, Starlink failover, and reliable home networking.",
      newest_item_title: "Why Doesn't Starlink Have a Tier for Firefighters?",
      newest_item_date: "2026-12-28T14:55:40-04:00",
      newest_item_date_ast: "2026-12-28 2:55 PM AST",
      newest_item_date_utc: "2026-12-28T18:55:40+00:00",
      sample_titles: [
        "Why Doesn't Starlink Have a Tier for Firefighters?",
        "Is This the End of Ollama and Hugging Face as We Know Them?",
        "The World's Greatest Pi-hole Tutorial 2027 - Block Ads on Every Device!",
        "Is Your UniFi Gateway Post-Quantum Ready? (5 Minute Test)",
        "This Is the Only Travel Router You'll Ever Need (GL.iNet Mudi 7)"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: Lawrence Systems",
      site_url: "https://www.youtube.com/@LAWRENCESYSTEMS",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCHkYOD-3fZbuGhwsADBd9ZQ",
      category: "OpenWrt & networking",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Deep-dive home/prosumer networking, pfSense/UniFi firewalling, VLAN segmentation, and occasional Home Assistant projects.",
      newest_item_title: "My Home Assistant Panel Has a Cat",
      newest_item_date: "2026-12-29T21:17:29-04:00",
      newest_item_date_ast: "2026-12-29 9:17 PM AST",
      newest_item_date_utc: "2026-12-30T01:17:29+00:00",
      sample_titles: [
        "My Home Assistant Panel Has a Cat",
        "The MSP Stack Was the Attack Surface | Streaming Security EP12",
        "This Made My Ryzen AI Box 3x Faster",
        "VLOG Thursday 520 JetKVM, Local AI Models, & Homelab Q&A",
        "This Ryzen AI Mini PC Powers My AI Sysadmin"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: Mactelecom Networks",
      site_url: "https://www.youtube.com/@MactelecomNetworks",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCYAXrH-tVzs6HjDcERyOd8A",
      category: "OpenWrt & networking",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Step-by-step Ubiquiti UniFi router, switch, and access-point walkthroughs for homeowners.",
      newest_item_title: "UniFi Remote Control : Unattended access, Screensharing Free!!",
      newest_item_date: "2026-12-21T13:22:55-04:00",
      newest_item_date_ast: "2026-12-21 1:22 PM AST",
      newest_item_date_utc: "2026-12-21T17:22:55+00:00",
      sample_titles: [
        "UniFi Remote Control : Unattended access, Screensharing Free!!",
        "UniFi Remote KVM: Control Any PC From Anywhere (Setup & First Look)",
        "Ubiquiti World Conference Miami One Month Away Massive giveaway",
        "UniFi SuperLink 3rd Party Monitoring with UniGuard Pro",
        "UniFi Action Button: One Press Sets Off the Alarm \u{1F6A8}"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: Willie Howe",
      site_url: "https://www.youtube.com/@WillieHowe",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCD-QkofF-bFBAcI83U8ZZeg",
      category: "OpenWrt & networking",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Practical UniFi networking, API automation, and smart-home network visibility tips.",
      newest_item_title: "Stop Managing UniFi Manually! Start Using the API",
      newest_item_date: "2026-12-29T09:00:10-04:00",
      newest_item_date_ast: "2026-12-29 9:00 AM AST",
      newest_item_date_utc: "2026-12-29T13:00:10+00:00",
      sample_titles: [
        "Stop Managing UniFi Manually! Start Using the API",
        "This Tiny AI Supercomputer Could Change Everything! | MSI EdgeXpert",
        "UniFi Can Finally See Your Smart Home Devices!",
        "Why Your Internet Lags During Downloads\u2014and How to Fix It",
        "UniFi Network 11 Dropped Server Support\u2014What Should You Do?"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: Ubiquiti",
      site_url: "https://www.youtube.com/@UbiquitiInc",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCCLpYbF6epWOUuJurR8INWA",
      category: "OpenWrt & networking",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Official UniFi Network and UniFi Protect major release overviews and feature demos.",
      newest_item_title: "Introducing: UniFi Remote | KVM Now Native to UniFi",
      newest_item_date: "2026-12-15T10:54:19-04:00",
      newest_item_date_ast: "2026-12-15 10:54 AM AST",
      newest_item_date_utc: "2026-12-15T14:54:19+00:00",
      sample_titles: [
        "Introducing: UniFi Remote | KVM Now Native to UniFi",
        "Introducing UniFi Protect 7.4",
        "Introducing: UniFi Network 11.1",
        "Introducing: UniFi Cloud Storage",
        "Introducing: Long-Range PoE Switching"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "OPNsense Core releases",
      site_url: "https://github.com/opnsense/core",
      feed_url: "https://github.com/opnsense/core/releases.atom",
      category: "OpenWrt & networking",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Official release feed for the open-source OPNsense router/firewall popular for home IoT VLAN segmentation.",
      newest_item_title: "26.7.11",
      newest_item_date: "2026-12-08T05:12:06-04:00",
      newest_item_date_ast: "2026-12-08 5:12 AM AST",
      newest_item_date_utc: "2026-12-08T09:12:06+00:00",
      sample_titles: [
        "26.7.11",
        "26.7.10",
        "27.1.b",
        "26.7.9",
        "26.7.8"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "AdGuard Home releases",
      site_url: "https://github.com/AdguardTeam/AdGuardHome",
      feed_url: "https://github.com/AdguardTeam/AdGuardHome/releases.atom",
      category: "OpenWrt & networking",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for the lightweight local DNS ad-blocker and local domain resolver commonly run as a Home Assistant add-on.",
      newest_item_title: "AdGuard Home v1.1.0-b.3",
      newest_item_date: "2026-12-21T12:57:09-04:00",
      newest_item_date_ast: "2026-12-21 12:57 PM AST",
      newest_item_date_utc: "2026-12-21T16:57:09+00:00",
      sample_titles: [
        "AdGuard Home v1.1.0-b.3",
        "AdGuard Home v1.0.3",
        "AdGuard Home v1.1.0-b.2",
        "AdGuard Home v1.0.2",
        "AdGuard Home v1.0.1"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Tailscale releases",
      site_url: "https://github.com/tailscale/tailscale",
      feed_url: "https://github.com/tailscale/tailscale/releases.atom",
      category: "OpenWrt & networking",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Client and daemon releases for Tailscale WireGuard mesh networking.",
      newest_item_title: "v1.106.8",
      newest_item_date: "2026-12-22T18:07:45-04:00",
      newest_item_date_ast: "2026-12-22 6:07 PM AST",
      newest_item_date_utc: "2026-12-22T22:07:45+00:00",
      sample_titles: [
        "v1.106.8",
        "v1.106.7",
        "v1.106.6",
        "v1.106.5",
        "v1.106.4"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "PeaNUT (UPS Dashboard) releases",
      site_url: "https://github.com/Brandawg93/PeaNUT",
      feed_url: "https://github.com/Brandawg93/PeaNUT/releases.atom",
      category: "OpenWrt & networking",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for the clean web dashboard for Network UPS Tools (NUT) power-backup monitoring.",
      newest_item_title: "v6.5.0",
      newest_item_date: "2026-12-28T18:43:32-04:00",
      newest_item_date_ast: "2026-12-28 6:43 PM AST",
      newest_item_date_utc: "2026-12-28T22:43:32+00:00",
      sample_titles: [
        "v6.5.0",
        "v6.4.0",
        "v6.3.0",
        "v6.2.0",
        "v6.1.2"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "NetAlertX releases",
      site_url: "https://github.com/jokob-sk/NetAlertX",
      feed_url: "https://github.com/jokob-sk/NetAlertX/releases.atom",
      category: "OpenWrt & networking",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for the self-hosted LAN device scanner and presence detector that integrates directly with Home Assistant.",
      newest_item_title: "v26.12.0 - \u{1F4E1} Dedicated Sync Nodes, DMZ controls, and scan resilience",
      newest_item_date: "2026-12-17T00:27:04-04:00",
      newest_item_date_ast: "2026-12-17 12:27 AM AST",
      newest_item_date_utc: "2026-12-17T04:27:04+00:00",
      sample_titles: [
        "v26.12.0 - \u{1F4E1} Dedicated Sync Nodes, DMZ controls, and scan resilience",
        "v26.11.1 - \u2714\uFE0F Healthcheck hotfix",
        "v26.11.0 - \u{1F510} LDAP auth, Pi-hole presence tuning, and state resilience",
        "v26.10.28 - \u{1FA79}Hotfix, Alpine base bump, and forgotten changes",
        "v26.10.24 - \u{1F4CA} Hardening, Data transparency and UI refinements"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Adrelien",
      site_url: "https://adrelien.com/",
      feed_url: "https://adrelien.com/rss/",
      category: "LoRaWAN & mesh radio",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "Hands-on, no-fluff reviews of Meshtastic/LoRa trackers, handheld nodes, and off-grid IoT hardware.",
      newest_item_title: "SenseCAP MeshTracker X1 Review: A $10 Bet on a New Chip",
      newest_item_date: "2026-12-28T13:56:34-04:00",
      newest_item_date_ast: "2026-12-28 1:56 PM AST",
      newest_item_date_utc: "2026-12-28T17:56:34+00:00",
      sample_titles: [
        "SenseCAP MeshTracker X1 Review: A $10 Bet on a New Chip",
        "ThinkNode M3 Review: The Square Tracker That Isn't Trying to Be a Card",
        "LilyGO T-Lora Pager Review: Packed With Features You Can't Use Yet",
        "The Morning After the Hurricane, Every Phone in the Valley Still Worked. None of Them Could Say Anything.",
        "The $20 Radio That's Building an Internet Nobody Can Switch Off"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false
    },
    {
      name: "Hackaday: LoRa",
      site_url: "https://hackaday.com/tag/lora/",
      feed_url: "https://hackaday.com/tag/lora/feed/",
      category: "LoRaWAN & mesh radio",
      format: "rss",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Tag-filtered feed of DIY LoRa, MeshCore, and long-range off-grid sensor hacks.",
      newest_item_title: "LoRA Module? How about NoRA \u2014 MeshCore on the LibreSDR",
      newest_item_date: "2026-12-21T15:30:26-04:00",
      newest_item_date_ast: "2026-12-21 3:30 PM AST",
      newest_item_date_utc: "2026-12-21T19:30:26+00:00",
      sample_titles: [
        "LoRA Module? How about NoRA \u2014 MeshCore on the LibreSDR",
        "The Hidden Microcontroller Inside a LoRa chip",
        "Building an ADS-B Receiver For Less Than You Think",
        "Meshtastic Pet Tracking",
        "FCC ISM Rules May Shatter Lora Mesh Communities"
      ],
      http_status: 200,
      notes: "Hack and project write-ups; deprioritized.",
      cors_browser_fetch: false
    },
    {
      name: "The Things Network Forum",
      site_url: "https://www.thethingsnetwork.org/forum/",
      feed_url: "https://www.thethingsnetwork.org/forum/latest.rss",
      category: "LoRaWAN & mesh radio",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Community discussions on LoRaWAN gateways, solar sensors, and long-range home/property telemetry.",
      newest_item_title: "BACnet over LoRaWAN, unchanged: a BACnet data link layer (proof of concept)",
      newest_item_date: "2026-12-29T12:32:02-04:00",
      newest_item_date_ast: "2026-12-29 12:32 PM AST",
      newest_item_date_utc: "2026-12-29T16:32:02+00:00",
      sample_titles: [
        "BACnet over LoRaWAN, unchanged: a BACnet data link layer (proof of concept)",
        "Ready-to-flash Basics Station image with Cockpit web UI for RAK7248 (SX1302)",
        "RFPlot: LoRaWAN tender planning with per-gateway limits and N-1 checks",
        "Updating a Dragino LHT52 on Linux and verifying firmware v1.2 on TTN (EU868)",
        "Exploring LoRaWAN for a camp in Stayner, Ontario"
      ],
      http_status: 200,
      notes: "Forum feed; includes support discussions.",
      cors_browser_fetch: false
    },
    {
      name: "YouTube: Gridless Geek",
      site_url: "https://www.youtube.com/@GridlessGeek",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UC1Ys9f3Gq9Nle8SEjBKyMbQ",
      category: "LoRaWAN & mesh radio",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "Practical tutorials comparing Meshtastic and MeshCore, flashing Heltec/RAK boards, and configuring solar repeaters.",
      newest_item_title: "MeshCore Companion, Repeater or Room Server? Pick the Right Job",
      newest_item_date: "2026-12-29T14:00:01-04:00",
      newest_item_date_ast: "2026-12-29 2:00 PM AST",
      newest_item_date_utc: "2026-12-29T18:00:01+00:00",
      sample_titles: [
        "MeshCore Companion, Repeater or Room Server? Pick the Right Job",
        "Don't Flash the Wrong Heltec V4 Firmware (R2 vs R8 Explained)",
        "One Radio, Both Meshes: How to Switch Between Meshtastic and MeshCore",
        "Long Fast vs Long Turbo: Why Meshtastic's New US Default Can't Hear Yours",
        "Your Meshtastic Node Might Be Hurting the Mesh (Roles, Repeaters, Placement)"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: Signal Within Reach",
      site_url: "https://www.youtube.com/@SignalWithinReach",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCzJUcoYaWzVLUN7obqAhmAw",
      category: "LoRaWAN & mesh radio",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Frequent, bite-sized MeshCore and off-grid LoRa mesh troubleshooting tips and node setup advice.",
      newest_item_title: "MeshCore Setting Change? Switch Your Handheld Last #Shorts",
      newest_item_date: "2026-12-29T13:00:00-04:00",
      newest_item_date_ast: "2026-12-29 1:00 PM AST",
      newest_item_date_utc: "2026-12-29T17:00:00+00:00",
      sample_titles: [
        "MeshCore Setting Change? Switch Your Handheld Last #Shorts",
        "Is MeshCore Going Paid? Check Which MeshCore #Shorts",
        "MeshCore Fails Away From Home? Reset the Route #Shorts",
        "MeshCore Update: What Changed in 2026, and What It Means for Your Radio",
        "MeshCore Message Only Says Sent? Here's Why #Shorts"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: ShotokuTech",
      site_url: "https://www.youtube.com/@ShotokuTech",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCVLFPElMW9nfMZrlsB1j2QA",
      category: "LoRaWAN & mesh radio",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Regular hands-on unboxings and setup walkthroughs of Heltec/LilyGO Meshtastic nodes and ESP32-S3 gadgets.",
      newest_item_title: "Best of 2026 DIY Tech: My Top Picks & Community Nominations | ShotokuTech Live Ep. 77",
      newest_item_date: "2026-12-29T11:45:13-04:00",
      newest_item_date_ast: "2026-12-29 11:45 AM AST",
      newest_item_date_utc: "2026-12-29T15:45:13+00:00",
      sample_titles: [
        "Best of 2026 DIY Tech: My Top Picks & Community Nominations | ShotokuTech Live Ep. 77",
        "30 Offline Multiplayer Games on a $10 ESP32-S3",
        "The Ultimate Off-Grid Pocket Node? Unboxing the Heltec MeshPocket V2",
        "Best of 2026 Next Monday on ShotokuTech Live",
        "ESP32 Multi-Player Games! + More Tech News | ShotokuTech Live Ep. 76"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: The Tech Prepper",
      site_url: "https://www.youtube.com/@TheTechPrepper",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCacth3foPsjqgV4wW4kuDDw",
      category: "LoRaWAN & mesh radio",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Practical off-grid comms, solar power, and local-AI-over-radio resilience experiments.",
      newest_item_title: "Local AI over Radio - Experiment",
      newest_item_date: "2026-12-26T21:17:00-04:00",
      newest_item_date_ast: "2026-12-26 9:17 PM AST",
      newest_item_date_utc: "2026-12-27T01:17:00+00:00",
      sample_titles: [
        "Local AI over Radio - Experiment",
        "Using a Flip Phone for 508 Days \u2014 Going Offpunk",
        "A Sneak Peek at My Off-Grid Base Camp (Unedited)",
        "What Off-Grid Communications Really Looks Like",
        "Is it Time to Return to Offline Computing?"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "Meshtastic Home Assistant releases",
      site_url: "https://github.com/meshtastic/home-assistant",
      feed_url: "https://github.com/meshtastic/home-assistant/releases.atom",
      category: "LoRaWAN & mesh radio",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for the official Meshtastic integration bringing off-grid LoRa sensors, GPS trackers, and messaging into Home Assistant.",
      newest_item_title: "v0.10.1",
      newest_item_date: "2026-12-22T10:59:01-04:00",
      newest_item_date_ast: "2026-12-22 10:59 AM AST",
      newest_item_date_utc: "2026-12-22T14:59:01+00:00",
      sample_titles: [
        "v0.10.1",
        "v0.10.0",
        "v0.9.0",
        "0.8.0",
        "0.7.3"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "MeshCore Home Assistant releases",
      site_url: "https://github.com/meshcore-dev/meshcore-ha",
      feed_url: "https://github.com/meshcore-dev/meshcore-ha/releases.atom",
      category: "LoRaWAN & mesh radio",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for the official MeshCore integration connecting MeshCore radios and telemetry directly into Home Assistant.",
      newest_item_title: "v3.0.11",
      newest_item_date: "2026-12-29T19:19:45-04:00",
      newest_item_date_ast: "2026-12-29 7:19 PM AST",
      newest_item_date_utc: "2026-12-29T23:19:45+00:00",
      sample_titles: [
        "v3.0.11",
        "v3.0.10",
        "v3.0.9",
        "v3.0.8",
        "v3.0.7"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Meshtastic UI for HA releases",
      site_url: "https://github.com/Daring-Designs/meshtastic-ui-ha",
      feed_url: "https://github.com/Daring-Designs/meshtastic-ui-ha/releases.atom",
      category: "LoRaWAN & mesh radio",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for the HACS Meshtastic dashboard, node map, and messaging sidebar inside Home Assistant.",
      newest_item_title: "v1.2.0-rc.5",
      newest_item_date: "2026-12-04T08:03:07-04:00",
      newest_item_date_ast: "2026-12-04 8:03 AM AST",
      newest_item_date_utc: "2026-12-04T12:03:07+00:00",
      sample_titles: [
        "v1.2.0-rc.5",
        "v1.2.0-rc.4",
        "v1.2.0-rc.3",
        "v1.2.0-rc.2",
        "v1.2.0-rc.1"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Meshtastic Apple releases",
      site_url: "https://github.com/meshtastic/Meshtastic-Apple",
      feed_url: "https://github.com/meshtastic/Meshtastic-Apple/releases.atom",
      category: "LoRaWAN & mesh radio",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Release notes for the official iOS and macOS Meshtastic client app.",
      newest_item_title: "v2.7.31",
      newest_item_date: "2026-12-24T12:33:09-04:00",
      newest_item_date_ast: "2026-12-24 12:33 PM AST",
      newest_item_date_utc: "2026-12-24T16:33:09+00:00",
      sample_titles: [
        "v2.7.31",
        "v2.7.30",
        "v2.7.29",
        "v2.7.28",
        "v2.7.27"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Meshtastic Web Client releases",
      site_url: "https://github.com/meshtastic/web",
      feed_url: "https://github.com/meshtastic/web/releases.atom",
      category: "LoRaWAN & mesh radio",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for the browser-based Meshtastic configuration and messaging client.",
      newest_item_title: "v2.8.3",
      newest_item_date: "2026-12-20T22:13:40-04:00",
      newest_item_date_ast: "2026-12-20 10:13 PM AST",
      newest_item_date_utc: "2026-12-21T02:13:40+00:00",
      sample_titles: [
        "v2.8.3",
        "v2.8.2",
        "v2.8.1",
        "v2.8.0",
        "v2.7.2"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Gizmodo: Smart Home",
      site_url: "https://gizmodo.com/tag/smart-home",
      feed_url: "https://gizmodo.com/tag/smart-home/feed",
      category: "Smart home news",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Tag-filtered consumer reviews and buying advice on smart lighting, cameras, locks, and home gadgets.",
      newest_item_title: "Ultra-Realistic LED \u2018Skylight\u2019 Might Get the Smart Features It Should\u2019ve Had All Along",
      newest_item_date: "2026-12-28T16:15:43-04:00",
      newest_item_date_ast: "2026-12-28 4:15 PM AST",
      newest_item_date_utc: "2026-12-28T20:15:43+00:00",
      sample_titles: [
        "Ultra-Realistic LED \u2018Skylight\u2019 Might Get the Smart Features It Should\u2019ve Had All Along",
        "Anker Eufy Video Doorbell S4 Review: You Can See Everything (in Front of Your Door)",
        "Eve\u2019s New Smart Thermostat Is Apple-Friendly and Affordable",
        "When You Stare at Xiaomi\u2019s New Smart Speaker, It Stares Back",
        "Matic Teases a Cuphead-Looking Robot for the Spring"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false
    },
    {
      name: "GearBrain",
      site_url: "https://www.gearbrain.com/",
      feed_url: "https://www.gearbrain.com/feeds/feed.rss",
      category: "Smart home news",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "Plain-language smart-home device reviews and homeowner buying guides covering locks, security, and appliances.",
      newest_item_title: "The 10 Biggest Smart Home, Smart Device, and Wearable Developments of 2026",
      newest_item_date: "2026-12-29T13:12:01-04:00",
      newest_item_date_ast: "2026-12-29 1:12 PM AST",
      newest_item_date_utc: "2026-12-29T17:12:01+00:00",
      sample_titles: [
        "The 10 Biggest Smart Home, Smart Device, and Wearable Developments of 2026",
        "Best Backup Power for Winter Storm Outages in 2027: Indoor-Safe Options With No Fumes",
        "Best Whole-Home Backup Power System in 2027: Ranked for Central A/C and Heavy Loads",
        "From Chatbots to Personal Assistants: How AI Is Taking on Everyday Tasks",
        "How to Stay Connected When Traveling Across Multiple Countries"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false
    },
    {
      name: "HomeTech.fm Podcast",
      site_url: "https://hometech.fm/",
      feed_url: "https://www.hometech.fm/shows?format=rss",
      category: "Smart home news",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Long-running weekly smart-home podcast covering practical home automation, lighting, AV, networking, and real-world gear.",
      newest_item_title: "Episode 601 - The 12th Annual Technology.fm Fireside Chat",
      newest_item_date: "2026-12-24T18:00:00-04:00",
      newest_item_date_ast: "2026-12-24 6:00 PM AST",
      newest_item_date_utc: "2026-12-24T22:00:00+00:00",
      sample_titles: [
        "Episode 601 - The 12th Annual Technology.fm Fireside Chat",
        "Episode 600 - Harmony Has Risen",
        "Episode 599 - Sergeant Squirrel",
        "Episode 598 - Twelve Seconds to Shut Off",
        "Episode 597 - Ring (Finally) Takes Flight"
      ],
      http_status: 200,
      notes: "Feed response was 2,373,725 bytes, above the worker's 800,000-byte read limit; check that truncated XML still parses.",
      cors_browser_fetch: false
    },
    {
      name: "YouTube: LifeHackster",
      site_url: "https://www.youtube.com/@LifeHackster",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCr3zseJE_oWODbaDStGIayg",
      category: "Smart home news",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "high",
      why: "No-nonsense real-world testing of PoE/Wi-Fi security cameras, video doorbells, smart locks, and local-storage NVR kits.",
      newest_item_title: "Who Needs STARVIS 2?! This CHEAPER Dash Cam Is GOOD! \u{1F92F}",
      newest_item_date: "2026-12-24T14:00:36-04:00",
      newest_item_date_ast: "2026-12-24 2:00 PM AST",
      newest_item_date_utc: "2026-12-24T18:00:36+00:00",
      sample_titles: [
        "Who Needs STARVIS 2?! This CHEAPER Dash Cam Is GOOD! \u{1F92F}",
        "70mai A900 Review - Better Than STARVIS 2 for LESS?!",
        "Window Security Cameras Compared - Which is the BEST?",
        "BEST Window Security Camera?! - eufy vs Tapo vs Wyze vs Baseus",
        "Wyze Bulb Cam Pan Color - Things to KNOW in 1 Minute!"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: Vacuum Wars",
      site_url: "https://www.youtube.com/@VacuumWars",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCvavJlMjlTd4wLwi9yKCtew",
      category: "Smart home news",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Rigorous lab-tested comparisons and buying advice for smart robot vacuums and mops.",
      newest_item_title: "Dreame Robot Vacuum Production Reportedly Resumes",
      newest_item_date: "2026-12-29T17:21:31-04:00",
      newest_item_date_ast: "2026-12-29 5:21 PM AST",
      newest_item_date_utc: "2026-12-29T21:21:31+00:00",
      sample_titles: [
        "Dreame Robot Vacuum Production Reportedly Resumes",
        "iRobot Is Returning to CES After Seven Years",
        "Dreame L50 Ultra Review: Great Pet Hair Pickup, One Weakness \u{1F436}",
        "TP-Link Issues Security Warning for Four Tapo Robot Vacuums #notsponsored #vacuumwars #smarthome",
        "Roborock Saros Z70\u2019s Robot Arm Picks Up an Object \u{1F916}"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: Just A Dad Approved",
      site_url: "https://www.youtube.com/@JustADad",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCS-sk6Bpjsmq1TBM_ir-q5w",
      category: "Smart home news",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Straightforward hands-on homeowner testing of robot vacuums, smart appliances, and everyday home gadgets.",
      newest_item_title: "Why does my vacuum have a hand? Roborock Saros Z70",
      newest_item_date: "2026-12-29T09:22:00-04:00",
      newest_item_date_ast: "2026-12-29 9:22 AM AST",
      newest_item_date_utc: "2026-12-29T13:22:00+00:00",
      sample_titles: [
        "Why does my vacuum have a hand? Roborock Saros Z70",
        "Is this the smartest vacuum ever? #gadgets #tech #shorts",
        "This Robot has an Arm part 2",
        "ecovacs X12s vs Dyson Robot Vacuum",
        "Before You Buy a Roborock Qrevo 2 Pro, Watch This! 7 Models Compared"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: Steve DOES",
      site_url: "https://www.youtube.com/@SteveDOES",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UC7Wy-UuuwOqHxu4JeVWVX4g",
      category: "Smart home news",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Consumer-friendly reviews of smart floodlight cameras, outdoor security gear, and smart-home deals.",
      newest_item_title: "You Can\u2019t Hide From The Anker eufy TrackLight Cam S1!",
      newest_item_date: "2026-12-14T12:16:37-04:00",
      newest_item_date_ast: "2026-12-14 12:16 PM AST",
      newest_item_date_utc: "2026-12-14T16:16:37+00:00",
      sample_titles: [
        "You Can\u2019t Hide From The Anker eufy TrackLight Cam S1!",
        "My Favorite Amazon Home Tech Deals - Cyber Monday 2026",
        "Best Earbuds of 2026 - My Top Picks!",
        "Anker SOLIX S2000 vs S5000 vs E10: Which Backup Power Fits Your Home?",
        "Don't Throw Away That Router \u2013 Do This Instead #lifehack #wifi #smart"
      ],
      http_status: 200,
      notes: null,
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "Frigate NVR releases",
      site_url: "https://github.com/blakeblackshear/frigate",
      feed_url: "https://github.com/blakeblackshear/frigate/releases.atom",
      category: "Smart home news",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for the premier local AI object-detection NVR built specifically for Home Assistant.",
      newest_item_title: "0.18.4 Release",
      newest_item_date: "2026-12-08T07:54:19-04:00",
      newest_item_date_ast: "2026-12-08 7:54 AM AST",
      newest_item_date_utc: "2026-12-08T11:54:19+00:00",
      sample_titles: [
        "0.18.4 Release",
        "Release 0.18.3",
        "0.18.2 Release",
        "0.18.1 Release",
        "0.18.0 Release"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "go2rtc releases",
      site_url: "https://github.com/AlexxIT/go2rtc",
      feed_url: "https://github.com/AlexxIT/go2rtc/releases.atom",
      category: "Smart home news",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for the ultra-low-latency WebRTC/RTSP camera streaming engine embedded in Home Assistant and Frigate.",
      newest_item_title: "v1.11.0 - 2026-12-16",
      newest_item_date: "2026-12-16T15:37:31-04:00",
      newest_item_date_ast: "2026-12-16 3:37 PM AST",
      newest_item_date_utc: "2026-12-16T19:37:31+00:00",
      sample_titles: [
        "v1.11.0 - 2026-12-16",
        "v1.10.0 - 2026-11-29",
        "v1.9.15 - 2026-10-25",
        "v1.9.14 - 2026-01-19",
        "v1.9.13 - 2025-12-14"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "Scrypted releases",
      site_url: "https://github.com/koush/scrypted",
      feed_url: "https://github.com/koush/scrypted/releases.atom",
      category: "Smart home news",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for the fast local camera NVR and HomeKit Secure Video/Home Assistant camera bridge.",
      newest_item_title: "v0.149.1",
      newest_item_date: "2026-12-07T14:58:43-04:00",
      newest_item_date_ast: "2026-12-07 2:58 PM AST",
      newest_item_date_utc: "2026-12-07T18:58:43+00:00",
      sample_titles: [
        "v0.149.1",
        "v0.150.0",
        "v0.147.0",
        "v0.145.0",
        "v0.143.0"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "EVCC (EV & Solar Charging) releases",
      site_url: "https://github.com/evcc-io/evcc",
      feed_url: "https://github.com/evcc-io/evcc/releases.atom",
      category: "Smart home news",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for open-source solar-surplus EV charger and home-energy load management that integrates cleanly with Home Assistant.",
      newest_item_title: "0.321.1",
      newest_item_date: "2026-12-18T10:56:00-04:00",
      newest_item_date_ast: "2026-12-18 10:56 AM AST",
      newest_item_date_utc: "2026-12-18T14:56:00+00:00",
      sample_titles: [
        "0.321.1",
        "0.321.0",
        "0.320.0",
        "0.319.1",
        "0.319.0"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf.",
      cors_browser_fetch: false
    },
    {
      name: "selfh.st",
      site_url: "https://selfh.st/",
      feed_url: "https://selfh.st/rss/",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "The flagship weekly newsletter and news feed for self-hosted apps, Docker tooling, and local-first software updates.",
      newest_item_title: "Self-Host Weekly (26 December 2026)",
      newest_item_date: "2026-12-26T09:17:47-04:00",
      newest_item_date_ast: "2026-12-26 9:17 AM AST",
      newest_item_date_utc: "2026-12-26T13:17:47+00:00",
      sample_titles: [
        "Self-Host Weekly (26 December 2026)",
        "Self-Host Weekly (18 December 2026)",
        "Self-Host Weekly (11 December 2026)",
        "Self-Host Weekly (4 December 2026)",
        "Self-Hosting Wrapped: Year-in-Review Tools"
      ],
      http_status: 200,
      notes: "Self-hosting source, placed under Home Assistant as hosting infrastructure.",
      cors_browser_fetch: false
    },
    {
      name: "Noted.lol",
      site_url: "https://noted.lol/",
      feed_url: "https://noted.lol/rss/",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Practical Docker Compose guides, homelab reverse-proxy tutorials, and hands-on reviews of self-hosted apps.",
      newest_item_title: "What Happens When File Browser Quantum Opens 77,080 Files",
      newest_item_date: "2026-12-17T14:43:30-04:00",
      newest_item_date_ast: "2026-12-17 2:43 PM AST",
      newest_item_date_utc: "2026-12-17T18:43:30+00:00",
      sample_titles: [
        "What Happens When File Browser Quantum Opens 77,080 Files",
        "How to Set Up Pangolin for Your Homelab",
        "How to Track Restocks Without Watching the Whole Page",
        "How to Save Web Pages With Karakeep and Know They\u2019ll Still Open",
        "RDM \u2013 Self-Hosted Magazine and Comic Discovery"
      ],
      http_status: 200,
      notes: "Self-hosting source, placed under Home Assistant as hosting infrastructure.",
      cors_browser_fetch: false
    },
    {
      name: "VirtualizationHowto",
      site_url: "https://www.virtualizationhowto.com/",
      feed_url: "https://www.virtualizationhowto.com/feed/",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Frequent Proxmox VE tutorials, mini-PC homelab comparisons, and virtualization guides relevant to hosting HAOS.",
      newest_item_title: "This Open-Source KVM Hypervisor Does Shared Storage Better Than Proxmox",
      newest_item_date: "2026-12-29T08:45:00-04:00",
      newest_item_date_ast: "2026-12-29 8:45 AM AST",
      newest_item_date_utc: "2026-12-29T12:45:00+00:00",
      sample_titles: [
        "This Open-Source KVM Hypervisor Does Shared Storage Better Than Proxmox",
        "I Priced My Home Lab in the Cloud and Got a $94,000 Reality Check",
        "My 5 Favorite Home Lab Operating Systems going into 2027",
        "Minisforum Teases MS-A3 Ultra and a 192GB Mini PC for Home Labs in 2027",
        "5 Home Lab Projects to Try This Weekend: December 25, 2026"
      ],
      http_status: 200,
      notes: "Self-hosting source, placed under Home Assistant as hosting infrastructure.",
      cors_browser_fetch: false
    },
    {
      name: "SimpleHomelab",
      site_url: "https://www.simplehomelab.com/",
      feed_url: "https://www.simplehomelab.com/feed/",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Beginner-friendly Docker, mini-PC, NAS, and self-hosted smart-home infrastructure guides (formerly SmartHomeBeginner).",
      newest_item_title: "UDMS Part 2: Homelab Hardware I Love: Mini PC, NAS, Free VPS",
      newest_item_date: "2026-12-25T14:06:07-04:00",
      newest_item_date_ast: "2026-12-25 2:06 PM AST",
      newest_item_date_utc: "2026-12-25T18:06:07+00:00",
      sample_titles: [
        "UDMS Part 2: Homelab Hardware I Love: Mini PC, NAS, Free VPS",
        "TWIL 2026 Wk49: Docker GC Cron Not Running (6-Field Trap)",
        "TWIL 2026 Wk48: MariaDB Docker Upgrade Mistake I Never Saw",
        "OPNsense DNS Redirect Breaking Traefik SSL? The Easy Fix",
        "UDMS Part 1: Ultimate Docker Media Server v3, Made Simple"
      ],
      http_status: 200,
      notes: "Self-hosting source, placed under Home Assistant as hosting infrastructure.",
      cors_browser_fetch: false
    },
    {
      name: "Marius Hosting",
      site_url: "https://mariushosting.com/",
      feed_url: "https://mariushosting.com/feed/",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Step-by-step Docker container install guides and NAS news for homeowners running Synology or UGREEN NAS boxes.",
      newest_item_title: "Self-Hosted NAS News \u2013 End of December 2026",
      newest_item_date: "2026-12-29T18:01:36-04:00",
      newest_item_date_ast: "2026-12-29 6:01 PM AST",
      newest_item_date_utc: "2026-12-29T22:01:36+00:00",
      sample_titles: [
        "Self-Hosted NAS News \u2013 End of December 2026",
        "How to Install Blip on Your UGREEN NAS",
        "Moving to a New NAS Without Losing Your Docker Containers",
        "How to Install BitGauge on Your Asustor NAS",
        "How to Install Blip on Your Synology NAS"
      ],
      http_status: 200,
      notes: "Self-hosting source, placed under Home Assistant as hosting infrastructure.",
      cors_browser_fetch: false
    },
    {
      name: "Self Host Lab",
      site_url: "https://selfhostlab.io/",
      feed_url: "https://selfhostlab.io/feed/",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Timely release coverage and security-patch alerts for Proxmox VE, Docker, and major self-hosted services.",
      newest_item_title: "Forgejo Patches Critical Zero-Day Exploited Against Codeberg",
      newest_item_date: "2026-12-29T03:52:50-04:00",
      newest_item_date_ast: "2026-12-29 3:52 AM AST",
      newest_item_date_utc: "2026-12-29T07:52:50+00:00",
      sample_titles: [
        "Forgejo Patches Critical Zero-Day Exploited Against Codeberg",
        "AudioBookshelf 3.0 Ships With a New React Web Client and Built-In E-Reader",
        "Immich 4.0 Launches with Passkeys, HDR Previews and FUTO Backups",
        "Proxmox VE Patches Critical QEMU Guest Escape and Multiple Root Code Execution Flaws",
        "Gitea 28.5.0 Patches Critical Push-Mirror RCE and 21 Other Vulnerabilities"
      ],
      http_status: 200,
      notes: "Self-hosting source, placed under Home Assistant as hosting infrastructure.",
      cors_browser_fetch: false
    },
    {
      name: "IT's FOSS: Home Lab",
      site_url: "https://itsfoss.com/tag/homelab/",
      feed_url: "https://itsfoss.com/tag/homelab/rss/",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Tag-filtered articles fixing common homelab annoyances like Docker port sprawl, reverse proxies, and mini-NAS hardware.",
      newest_item_title: "I Got Tired of Remembering Ports for 30 Docker Apps in My Homelab. Here's How I Fixed it",
      newest_item_date: "2026-11-04T02:36:35-04:00",
      newest_item_date_ast: "2026-11-04 2:36 AM AST",
      newest_item_date_utc: "2026-11-04T06:36:35+00:00",
      sample_titles: [
        "I Got Tired of Remembering Ports for 30 Docker Apps in My Homelab. Here's How I Fixed it",
        "How I Fixed the Biggest Annoyance of My Homelab",
        "ZimaCube 2 Review: Combining Self-hosting, NAS and Local AI in a Single Package",
        "What Google Photos? Self-Hosting Photo Storage with PhotoPrism Using Docker in My Homelab",
        "Here are Your Choices for an Open Source NAS Operating System"
      ],
      http_status: 200,
      notes: "Self-hosting source, placed under Home Assistant as hosting infrastructure.",
      cors_browser_fetch: true
    },
    {
      name: "Proxmox Forum: Announcements",
      site_url: "https://forum.proxmox.com/forums/announcements.7/",
      feed_url: "https://forum.proxmox.com/forums/announcements.7/index.rss",
      category: "Home Assistant",
      format: "rss",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Official Proxmox VE, Backup Server, and Datacenter Manager release announcements.",
      newest_item_title: "Proxmox Datacenter Manager 1.2 released!",
      newest_item_date: "2026-12-02T10:03:53-04:00",
      newest_item_date_ast: "2026-12-02 10:03 AM AST",
      newest_item_date_utc: "2026-12-02T14:03:53+00:00",
      sample_titles: [
        "Proxmox Datacenter Manager 1.2 released!",
        "Proxmox Virtual Environment 9.3 released!",
        "Proxmox announces global 24/7 enterprise support and launches Proxmox North America Inc.",
        "Proxmox Virtual Environment now available for 64-bit ARM (arm64)!",
        "New Debug Symbol (dbgsym) Package Repository"
      ],
      http_status: 200,
      notes: "Self-hosting source, placed under Home Assistant as hosting infrastructure. Forum feed; includes support discussions.",
      cors_browser_fetch: false
    },
    {
      name: "YouTube: Techno Tim",
      site_url: "https://www.youtube.com/@TechnoTim",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCOk-gHyjcWZNj3Br4oxwh0A",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Hands-on tutorials on Proxmox, Docker GitOps, reverse proxies, and turning older GPUs into local AI gateways.",
      newest_item_title: "I Finally Found GitOps for Docker",
      newest_item_date: "2026-12-19T13:41:38-04:00",
      newest_item_date_ast: "2026-12-19 1:41 PM AST",
      newest_item_date_utc: "2026-12-19T17:41:38+00:00",
      sample_titles: [
        "I Finally Found GitOps for Docker",
        "I Turned a 10-Year-Old GTX 1080 Into an AI Agent",
        "I Built My Own Intelligent AI Gateway",
        "I Didn't Know Linux Could Cache NFS Files Locally",
        "I Made My Local AI Pick Its Own Model"
      ],
      http_status: 200,
      notes: "Self-hosting source, placed under Home Assistant as hosting infrastructure.",
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: WunderTech",
      site_url: "https://www.youtube.com/@WunderTechTutorials",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UC1733iBvNpXIscZk4QnfYBw",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Clear tutorials on Proxmox setup, UniFi networking, Docker, and NAS backups (same creator as wundertech.net).",
      newest_item_title: "UniFi Finally Added What Everyone's Been Asking For",
      newest_item_date: "2026-12-23T19:00:14-04:00",
      newest_item_date_ast: "2026-12-23 7:00 PM AST",
      newest_item_date_utc: "2026-12-23T23:00:14+00:00",
      sample_titles: [
        "UniFi Finally Added What Everyone's Been Asking For",
        "UniFi's New KVM Isn't Really About the KVM",
        "Plex Tripled Its Lifetime Price. Here's What I'd Build Now",
        "Complete UniFi Network Configuration Guide (2026/2027)",
        "The Security Setup Every Home Lab Needs in 2026"
      ],
      http_status: 200,
      notes: "Self-hosting source, placed under Home Assistant as hosting infrastructure.",
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: Hardware Haven",
      site_url: "https://www.youtube.com/@HardwareHaven",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCgdTVe88YVSrOZ9qKumhULQ",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Budget mini-PC and low-power NAS hardware tests ideal for running Proxmox, Home Assistant, and Frigate.",
      newest_item_title: "I Let My 4-Year-Old Browse the Internet",
      newest_item_date: "2026-12-19T13:15:26-04:00",
      newest_item_date_ast: "2026-12-19 1:15 PM AST",
      newest_item_date_utc: "2026-12-19T17:15:26+00:00",
      sample_titles: [
        "I Let My 4-Year-Old Browse the Internet",
        "This Tiny Server Board is Wild...",
        "This Budget NAS Finally Got It Right",
        "This $56 NAS Case is WILD",
        "No Thanks Amazon... I'll Do THIS Instead."
      ],
      http_status: 200,
      notes: "Self-hosting source, placed under Home Assistant as hosting infrastructure.",
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: Raid Owl",
      site_url: "https://www.youtube.com/@RaidOwl",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UC9evhW4JB_UdXSLeZGy8lGw",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Practical homelab builds including Raspberry Pi local AI servers and self-hosted AI assistants.",
      newest_item_title: "LIVE - Post holiday flu, CES next week, Omarchy?",
      newest_item_date: "2026-12-29T14:06:06-04:00",
      newest_item_date_ast: "2026-12-29 2:06 PM AST",
      newest_item_date_utc: "2026-12-29T18:06:06+00:00",
      sample_titles: [
        "LIVE - Post holiday flu, CES next week, Omarchy?",
        "I built a Raspberry PI AI Server",
        "This is my local AI home lab assistant",
        "I switched back to Windows...",
        "This is peak local AI"
      ],
      http_status: 200,
      notes: "Self-hosting source, placed under Home Assistant as hosting infrastructure.",
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: Awesome Open Source",
      site_url: "https://www.youtube.com/@AwesomeOpenSource",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCwFpzG5MK5Shg_ncAhrgr9g",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Walkthroughs of self-hosted Docker apps, OpenWrt management tools, and local open-source utilities.",
      newest_item_title: "Devices and Device Groups in GlassWRT",
      newest_item_date: "2026-12-29T19:00:14-04:00",
      newest_item_date_ast: "2026-12-29 7:00 PM AST",
      newest_item_date_utc: "2026-12-29T23:00:14+00:00",
      sample_titles: [
        "Devices and Device Groups in GlassWRT",
        "OTA Agent Updates in GlassWRT",
        "Building Device Images in GlassWRT",
        "Network Setup in GlassWRT",
        "VLANs in GlassWRT"
      ],
      http_status: 200,
      notes: "Self-hosting source, placed under Home Assistant as hosting infrastructure.",
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: apalrd's adventures",
      site_url: "https://www.youtube.com/@apalrdsadventures",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCIgNWXsJcFwvFptmUic6wSw",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Thoughtful homelab engineering on low-power mini PCs, IPv6, Proxmox networking, and self-hosted services.",
      newest_item_title: "what my wife thinks of my #homelab ... #tech #ipv6 #minipc #networking #ethernet",
      newest_item_date: "2026-12-28T09:35:13-04:00",
      newest_item_date_ast: "2026-12-28 9:35 AM AST",
      newest_item_date_utc: "2026-12-28T13:35:13+00:00",
      sample_titles: [
        "what my wife thinks of my #homelab ... #tech #ipv6 #minipc #networking #ethernet",
        "I need your help deciding what to make next",
        "how I capture HTTPS traffic using a bridge+mitmproxy #cybersecurity #reverseengineering #https",
        "Tearing down my Nexus AI Station #minipc #storage #localai",
        "Do you even measure your code coverage? #softwareengineering #softwaretesting"
      ],
      http_status: 200,
      notes: "Self-hosting source, placed under Home Assistant as hosting infrastructure.",
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: DB Tech",
      site_url: "https://www.youtube.com/@DBTechYT",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCVy16RS5eEDh8anP8j94G2A",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Accessible Docker container tutorials and self-hosted homelab security experiments.",
      newest_item_title: "I Opened 64,000 Ports On My Server For 5 Days. Here's What Happened.",
      newest_item_date: "2026-12-08T09:00:11-04:00",
      newest_item_date_ast: "2026-12-08 9:00 AM AST",
      newest_item_date_utc: "2026-12-08T13:00:11+00:00",
      sample_titles: [
        "I Opened 64,000 Ports On My Server For 5 Days. Here's What Happened.",
        "ph-intercept: Your DNS Traffic as an Arcade Game (Pi-hole, AdGuard, Technitium)",
        "7 MORE Docker Compose Settings You MUST Know!",
        "Is Your Homelab Exposed? How to Check for Free",
        "7 Docker Compose Settings You MUST Know!"
      ],
      http_status: 200,
      notes: "Self-hosting source, placed under Home Assistant as hosting infrastructure.",
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: SpaceRex",
      site_url: "https://www.youtube.com/@SpaceRexWill",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UC_n6DdR6FClpCbWnNM7Zp6A",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "add",
      priority: "normal",
      why: "Practical NAS, TrueNAS, Synology, and local storage advice for homeowners hosting Docker and NVR footage.",
      newest_item_title: "Is TrueNAS Walking Away From Free Users?",
      newest_item_date: "2026-12-23T12:00:39-04:00",
      newest_item_date_ast: "2026-12-23 12:00 PM AST",
      newest_item_date_utc: "2026-12-23T16:00:39+00:00",
      sample_titles: [
        "Is TrueNAS Walking Away From Free Users?",
        "HOMELAB TOUR + Upgrades for 2027",
        "Synology's DSM Update Policy Makes No Sense",
        "Replacing QuickConnect With Tailscale For Ultimate Remote Access Security",
        "Finally fixing my offsite backup"
      ],
      http_status: 200,
      notes: "Self-hosting source, placed under Home Assistant as hosting infrastructure.",
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "YouTube: Proxmox",
      site_url: "https://www.youtube.com/@ProxmoxVE",
      feed_url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCG8gozAhzORUdfEQMuz_HjQ",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Official Proxmox VE and Proxmox Datacenter Manager release walkthrough videos.",
      newest_item_title: "What's new in Proxmox VE 9.3",
      newest_item_date: "2026-11-25T10:44:11-04:00",
      newest_item_date_ast: "2026-11-25 10:44 AM AST",
      newest_item_date_utc: "2026-11-25T14:44:11+00:00",
      sample_titles: [
        "What's new in Proxmox VE 9.3",
        "What's new in Proxmox Datacenter Manager 1.1",
        "What's new in Proxmox VE 9.2",
        "What's new in Proxmox VE 9.1",
        "What's new in Proxmox VE 9.0"
      ],
      http_status: 200,
      notes: "Self-hosting source, placed under Home Assistant as hosting infrastructure.",
      cors_browser_fetch: false,
      medium: "youtube"
    },
    {
      name: "Proxmox VE Helper-Scripts releases",
      site_url: "https://github.com/community-scripts/ProxmoxVE",
      feed_url: "https://github.com/community-scripts/ProxmoxVE/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for the community Proxmox LXC/VM helper scripts (including Home Assistant OS, Frigate, and MQTT one-liners).",
      newest_item_title: "2026-12-29",
      newest_item_date: "2026-12-29T20:10:45-04:00",
      newest_item_date_ast: "2026-12-29 8:10 PM AST",
      newest_item_date_utc: "2026-12-30T00:10:45+00:00",
      sample_titles: [
        "2026-12-29",
        "2026-12-28",
        "2026-12-27",
        "2026-12-26",
        "2026-12-25"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf. Self-hosting source, placed under Home Assistant as hosting infrastructure.",
      cors_browser_fetch: false
    },
    {
      name: "OHF Piper TTS releases",
      site_url: "https://github.com/OHF-Voice/piper1-gpl",
      feed_url: "https://github.com/OHF-Voice/piper1-gpl/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for the Open Home Foundation's fast local text-to-speech engine powering Home Assistant Assist.",
      newest_item_title: "v1.9.3",
      newest_item_date: "2026-12-28T16:30:49-04:00",
      newest_item_date_ast: "2026-12-28 4:30 PM AST",
      newest_item_date_utc: "2026-12-28T20:30:49+00:00",
      sample_titles: [
        "v1.9.3",
        "v1.9.2",
        "v1.9.1",
        "v1.9.0",
        "v1.8.0"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf. Self-hosting source, placed under Home Assistant as hosting infrastructure.",
      cors_browser_fetch: false
    },
    {
      name: "Wyoming Faster Whisper releases",
      site_url: "https://github.com/rhasspy/wyoming-faster-whisper",
      feed_url: "https://github.com/rhasspy/wyoming-faster-whisper/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for the local speech-to-text Wyoming service used in cloud-free Home Assistant voice pipelines.",
      newest_item_title: "v3.13.0",
      newest_item_date: "2026-12-15T14:14:05-04:00",
      newest_item_date_ast: "2026-12-15 2:14 PM AST",
      newest_item_date_utc: "2026-12-15T18:14:05+00:00",
      sample_titles: [
        "v3.13.0",
        "v3.12.0",
        "v3.11.1",
        "v3.11.0: Merge pull request #171 from OHF-Voice/release-3.11.0",
        "v3.10.1"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf. Self-hosting source, placed under Home Assistant as hosting infrastructure.",
      cors_browser_fetch: false
    },
    {
      name: "OHF Linux Voice Assistant releases",
      site_url: "https://github.com/OHF-Voice/linux-voice-assistant",
      feed_url: "https://github.com/OHF-Voice/linux-voice-assistant/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for turning Raspberry Pis and Linux boxes into local Home Assistant Assist voice satellites.",
      newest_item_title: "v2.2.1",
      newest_item_date: "2026-12-09T20:53:41-04:00",
      newest_item_date_ast: "2026-12-09 8:53 PM AST",
      newest_item_date_utc: "2026-12-10T00:53:41+00:00",
      sample_titles: [
        "v2.2.1",
        "v2.2.0",
        "v2.1.1",
        "v2.1.0",
        "v2.0.0"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf. Self-hosting source, placed under Home Assistant as hosting infrastructure.",
      cors_browser_fetch: false
    },
    {
      name: "Eclipse Mosquitto releases",
      site_url: "https://github.com/eclipse-mosquitto/mosquitto",
      feed_url: "https://github.com/eclipse-mosquitto/mosquitto/releases.atom",
      category: "Home Assistant",
      format: "atom",
      intake: "rss",
      status: "deprioritize",
      priority: "low",
      why: "Releases for the core local MQTT broker connecting ESPHome, Tasmota, Frigate, and LoRa devices to Home Assistant.",
      newest_item_title: "v2.1.4",
      newest_item_date: "2026-11-17T10:56:21-04:00",
      newest_item_date_ast: "2026-11-17 10:56 AM AST",
      newest_item_date_utc: "2026-11-17T14:56:21+00:00",
      sample_titles: [
        "v2.1.4",
        "v2.0.23",
        "v2.1.3",
        "v2.1.2",
        "v2.1.1"
      ],
      http_status: 200,
      notes: "Release changelog; keep in the collapsed release notes and industry shelf. Self-hosting source, placed under Home Assistant as hosting infrastructure.",
      cors_browser_fetch: false
    }
  ]
};

// functions/feed-topics.js
var TOPIC_GROUPS = [
  { id: "home-assistant", name: "Home Assistant" },
  { id: "matter-thread", name: "Matter & Thread" },
  { id: "networking", name: "Networking & Wi-Fi" },
  { id: "cameras", name: "Cameras & Security" },
  { id: "energy", name: "Energy & Power" },
  { id: "diy", name: "DIY & Sensors" },
  { id: "smart-home", name: "Smart home" },
  { id: "buying", name: "Buying advice" },
  { id: "community", name: "From the community" }
];
var SOURCE_DEFAULTS = {
  "Home Assistant": "home-assistant",
  "Matter & Thread": "matter-thread",
  "OpenWrt & networking": "networking",
  "ESPHome & DIY": "diy",
  "LoRaWAN & mesh radio": "diy",
  "Smart home news": "smart-home"
};
var TOPIC_RULES = [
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
      " vs. "
    ]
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
      "alarms"
    ]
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
      "ups"
    ]
  },
  {
    id: "matter-thread",
    keywords: ["matter", "thread border", "border router", "openthread", "thread network"]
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
      "mesh router"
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
      "lora",
      "meshtastic",
      "meshcore"
    ]
  },
  {
    id: "home-assistant",
    keywords: ["home assistant", "home-assistant", "nabu casa", "hass"]
  }
];
var SUMMARY_KEYWORDS = {
  cameras: ["frigate", "doorbell", "smart lock"],
  energy: ["smart plug", "energy monitor", "home battery"],
  "matter-thread": ["border router", "openthread"],
  networking: ["openwrt", "travel router"],
  diy: ["esphome", "esp32", "tasmota", "meshtastic", "meshcore", "lorawan"],
  "home-assistant": ["home assistant", "nabu casa"]
};
function isCommunityItem(item, feed) {
  const intake = feed && (feed.intake || feed.type || feed.format) || item && item.intake || "";
  if (intake === "arctic-shift") return true;
  const url = String(item && item.url || feed && feed.feed_url || "");
  return /reddit\.com\/r\//i.test(url) || /arctic-shift\.photon-reddit\.com/i.test(url);
}
function isDemotedStory(item) {
  return /\b(zigbee|z-wave|zwave)\b/i.test(String(item && item.title || ""));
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
function classifyItem(item, feed) {
  if (isCommunityItem(item, feed)) return "community";
  if (isDemotedStory(item)) return "shelf";
  const title = String(item && item.title || "").toLowerCase().replace(/\s+/g, " ").trim();
  const excerpt = String(item && item.excerpt || "").toLowerCase().replace(/\s+/g, " ").trim();
  if (buyingTitle(title)) return "buying";
  for (const rule of TOPIC_RULES) {
    if (rule.id === "buying") continue;
    if (rule.keywords.some((word) => keywordHit(title, word))) return rule.id;
  }
  for (const rule of TOPIC_RULES) {
    const extra = SUMMARY_KEYWORDS[rule.id] || [];
    if (extra.some((word) => keywordHit(excerpt, word))) return rule.id;
  }
  const category = feed && feed.category || item && item.category || "";
  return SOURCE_DEFAULTS[category] || "smart-home";
}

// functions/_feeds.js
var USER_AGENT = "HANewsBot/1.0 (+https://hanews.org/feeds)";
var FRESH_MS = 60 * 60 * 1e3;
var FEEDS_KV_KEY = "feeds:aggregate";
var MAX_BYTES = 8e5;
var PARSE_ITEMS = 12;
var KEEP_ITEMS = 8;
var KEEP_ITEMS_LOW = 4;
var AGGREGATE_MAX_BYTES = 18e5;
var AST = "America/Puerto_Rico";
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
  "arctic-shift.photon-reddit.com": 1,
  "github.com": 2,
  "www.youtube.com": 2,
  "youtube.com": 2
};
var STALE_MS = 48 * 60 * 60 * 1e3;
var FEEDS_HTML_KEY = "feeds:html";
function isArcticShift(feed) {
  const kind = String(feed && (feed.intake || feed.type || feed.format) || "");
  return kind === "arctic-shift";
}
function isLowPriority(feed) {
  if (!feed) return false;
  return feed.priority === "low" || feed.status === "deprioritize";
}
function keepCount(feed) {
  return isLowPriority(feed) ? KEEP_ITEMS_LOW : KEEP_ITEMS;
}
function capAggregate(aggregate, maxBytes = AGGREGATE_MAX_BYTES) {
  const feeds = aggregate && aggregate.feeds || [];
  const size = () => JSON.stringify(aggregate).length;
  if (size() <= maxBytes) return aggregate;
  const dropOne = (lowOnly) => {
    let target = null;
    for (const feed of feeds) {
      if (!feed.items || !feed.items.length) continue;
      if (lowOnly && !isLowPriority(feed)) continue;
      const oldest = feed.items[feed.items.length - 1];
      if (!target || String(oldest.date || "") < String(target.items[target.items.length - 1].date || "")) {
        target = feed;
      }
    }
    if (!target) return false;
    target.items = target.items.slice(0, -1);
    return true;
  };
  while (size() > maxBytes && dropOne(true)) {
  }
  while (size() > maxBytes && dropOne(false)) {
  }
  return aggregate;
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
function categoriesOf(catalog, feeds) {
  if (catalog && Array.isArray(catalog.categories) && catalog.categories.length) {
    return catalog.categories.slice();
  }
  const seen = [];
  for (const feed of feeds || []) {
    if (feed.category && !seen.includes(feed.category)) seen.push(feed.category);
  }
  return seen;
}
function aggregateFreshForMs(feeds) {
  const blocked = (feeds || []).some(
    (feed) => feed && feed.intake === "arctic-shift" && !feed.ok && feed.error === "HTTP 429"
  );
  return blocked ? 90 * 1e3 : FRESH_MS;
}
async function readFeedsKv(env) {
  try {
    const kv = env && env.SUBSCRIBERS;
    if (!kv || typeof kv.get !== "function") return null;
    const raw = await kv.get(FEEDS_KV_KEY, "json");
    if (raw && typeof raw === "object") return raw;
    if (typeof raw === "string" && raw) return JSON.parse(raw);
    return null;
  } catch (err) {
    return null;
  }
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
      const lastOkAt = prev.lastOkAt || prev.fetchedAt;
      const age = Date.now() - Date.parse(lastOkAt || "");
      return {
        ...feed,
        items: prev.items,
        lastOkAt,
        retained: true,
        stale: Number.isFinite(age) && age > STALE_MS
      };
    }
    return { ...feed, items: [], retained: false, lastOkAt: null };
  });
}
async function refreshFeeds(feeds, opts = {}) {
  const concurrency = opts.concurrency || 8;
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
        items: parsed.items.slice(0, keepCount(feed))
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
        items: parsed.items.slice(0, keepCount(feed))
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
  const url = safeUrl(decodeXml(String(value || "")), base);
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
function prepareFeedItems(feed) {
  const items = feed && feed.items || [];
  const kept = [];
  const held = [];
  for (const item of items) {
    if (noisyTitle(feed.feed_url || "", item.title || "")) held.push(item);
    else kept.push(item);
  }
  const usable = kept.length ? kept : held.filter((item) => !/\brevoked\b/i.test(item.title || ""));
  if (!(feed.feed_url || "").includes("releases.atom")) return usable;
  return usable.map((item) => ({ ...item, excerpt: "" }));
}
function noisyTitle(feedUrl, title) {
  if (/\(revoked\)|\brevoked\b/i.test(title)) return true;
  if (String(feedUrl).includes("meshtastic/firmware") && /\balpha\b/i.test(title)) return true;
  if (String(feedUrl).includes("chirpstack/chirpstack") && /-test\./i.test(title)) return true;
  if (String(feedUrl).includes("connectedhomeip") && /-te\d/i.test(title)) return true;
  return false;
}
function dedupeItems(items) {
  const kept = [];
  for (const item of items) {
    const idx = kept.findIndex(
      (current) => current.url === item.url || nearDuplicate(current, item)
    );
    if (idx === -1) {
      kept.push(item);
      continue;
    }
    if (isReleaseFeed(kept[idx]) && !isReleaseFeed(item)) kept[idx] = item;
  }
  return kept;
}
function isReleaseFeed(item) {
  const url = item.url || "";
  const feedUrl = item.feed_url || "";
  return /github\.com\/[^/]+\/[^/]+\/releases/i.test(url) || feedUrl.includes("releases.atom");
}
function nearDuplicate(a, b) {
  const na = normTitle(a.title);
  const nb = normTitle(b.title);
  if (!na || !nb) return false;
  if (na === nb) return true;
  const shorter = na.length <= nb.length ? na : nb;
  const longer = na.length <= nb.length ? nb : na;
  const shortKey = shorter.replace(/^v(?=\d)/, "");
  const contained = longer.includes(shorter) || shortKey !== shorter && longer.includes(shortKey);
  if (!contained) return false;
  if (isVersionTitle(shorter) && shortKey.length >= 5) return true;
  if (shorter.length < 8) return false;
  return shorter.length / longer.length >= 0.72;
}
function normTitle(title) {
  return String(title || "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
}
function isVersionTitle(norm) {
  const raw = norm.replace(/^v(?=\d)/, "").trim();
  if (!/^\d/.test(raw)) return false;
  const parts = raw.split(" ").filter(Boolean);
  if (parts.some((part) => !/^\d+$/.test(part) && !/^b\d+$/.test(part) && !/^rc\d+$/.test(part))) {
    return false;
  }
  if (parts[0].length >= 4) return true;
  return parts.length >= 3;
}
function topicItems(feeds, topicId) {
  const pool = [];
  for (const feed of feeds || []) {
    if (isLowPriority(feed)) continue;
    const items = prepareFeedItems(feed);
    for (const item of items) {
      const topic = item.topic || classifyItem(item, feed);
      if (topic === "shelf" || topic !== topicId) continue;
      pool.push({
        ...item,
        topic,
        source: feed.name,
        feed_url: feed.feed_url,
        category: feed.category,
        intake: feed.intake || ""
      });
    }
  }
  pool.sort(compareItems);
  const unique = dedupeItems(pool);
  const picked = [];
  const used = /* @__PURE__ */ new Map();
  for (const item of unique) {
    const n = used.get(item.source) || 0;
    if (n >= 3) continue;
    used.set(item.source, n + 1);
    picked.push(item);
    if (picked.length >= 16) return picked;
  }
  for (const item of unique) {
    if (picked.includes(item)) continue;
    picked.push(item);
    if (picked.length >= 16) break;
  }
  return picked;
}
function shelfItems(feeds) {
  const pool = [];
  for (const feed of feeds || []) {
    const low = isLowPriority(feed);
    for (const item of prepareFeedItems(feed).slice(0, 4)) {
      const topic = item.topic || classifyItem(item, feed);
      if (!low && topic !== "shelf") continue;
      pool.push({
        ...item,
        topic: "shelf",
        source: feed.name,
        feed_url: feed.feed_url,
        category: feed.category
      });
    }
  }
  pool.sort(compareItems);
  return dedupeItems(pool).slice(0, 18);
}
function prepareAggregate(aggregate) {
  const feeds = aggregate && aggregate.feeds || [];
  const groups = TOPIC_GROUPS.map((group) => ({
    id: group.id,
    name: group.name,
    items: topicItems(feeds, group.id)
  }));
  return {
    ...aggregate,
    page: {
      groups,
      shelf: shelfItems(feeds)
    }
  };
}
function legacyItems(feeds) {
  const pool = [];
  for (const feed of feeds || []) {
    if (isLowPriority(feed)) continue;
    for (const item of (feed.items || []).slice(0, 2)) {
      if (/\b(zigbee|z-wave|zwave)\b/i.test(item.title || "")) continue;
      pool.push({
        title: item.title,
        url: item.url,
        date: item.date,
        excerpt: item.excerpt || "",
        image: item.image || "",
        source: feed.name
      });
    }
  }
  pool.sort(compareItems);
  return pool.slice(0, 40);
}
function legacyShelf(feeds) {
  const pool = [];
  for (const feed of feeds || []) {
    if (!isLowPriority(feed)) continue;
    for (const item of (feed.items || []).slice(0, 2)) {
      pool.push({
        title: item.title,
        url: item.url,
        date: item.date,
        excerpt: "",
        source: feed.name
      });
    }
  }
  pool.sort(compareItems);
  return pool.slice(0, 18);
}
function renderFeedsPage(catalog, aggregate) {
  const feeds = aggregate.feeds || [];
  const categories = categoriesOf(catalog, feeds);
  const refreshed = formatAst(aggregate.refreshedAt, true);
  const staleNote = aggregate.stale ? " A newer check failed, so this is the last good copy." : "";
  const refreshLine = aggregate.updating ? "Updating. Headlines are stored hourly and this page does not fetch sources when you open it." : "Updated hourly. Last refresh: " + refreshed + "." + staleNote;
  const prepared = aggregate.page && Array.isArray(aggregate.page.groups);
  const grouped = prepared ? aggregate.page.groups.map((group) => ({ group, items: group.items || [] })) : [];
  const tabs = grouped.filter((entry) => entry.items.length).map(
    (entry) => '<a href="#' + esc(entry.group.id) + '">' + esc(entry.group.name) + "</a>"
  ).join("");
  let sections;
  let shelf;
  if (aggregate.updating) {
    sections = '<p class="feed-empty">Updating.</p>';
    shelf = [];
  } else if (prepared) {
    sections = grouped.map((entry) => renderTopicSection(entry.group, entry.items, false)).join("");
    shelf = aggregate.page.shelf || [];
  } else {
    const items = legacyItems(feeds);
    sections = items.length ? '<section class="topic-sec"><div class="topic-head"><h2>Latest</h2></div><div class="topic-grid legacy">' + items.map((item, index) => renderCard(item, index === 0 ? "lead" : "tile")).join("") + "</div></section>" : '<p class="feed-empty">No items from these sources on the last check.</p>';
    shelf = legacyShelf(feeds);
  }
  const shelfHtml = shelf.length ? '<details class="feed-shelf"><summary>Release notes &amp; industry</summary><div class="feed-shelf-list">' + shelf.map((item) => renderCard(item, "brief")).join("") + "</div></details>" : "";
  const sources = categories.map((category) => {
    const rows = feeds.filter((feed) => feed.category === category);
    if (!rows.length) return "";
    return '<h3 class="source-cat">' + esc(category) + '</h3><ul class="sources">' + rows.map(renderSource).join("") + "</ul>";
  }).join("");
  return '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Feeds \u2014 HA News</title>\n  <meta name="description" content="Headlines from the Home Assistant, Matter, OpenWrt, ESPHome, LoRaWAN, and smart-home sources HA News follows. Links go to the original. Excerpts are at most 300 characters.">\n  <link rel="canonical" href="https://hanews.org/feeds">\n  <link rel="alternate" type="text/x-opml" title="HA News feeds" href="https://hanews.org/feeds.opml">\n  <meta name="robots" content="index, follow">\n  <link rel="stylesheet" href="/styles.css">\n  <script src="/ga.js" defer></script>\n  <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>\n</head>\n<body>\n  <a class="skip" href="#main">Skip to content</a>\n  <div class="topbar" aria-hidden="true"></div>\n  <header class="masthead">\n    <div class="masthead__meta">\n      <span class="dateline">' + esc(formatDateline(/* @__PURE__ */ new Date())) + '</span>\n      <div class="masthead__aside">\n        <span class="masthead__edition">Home automation edition</span>\n        <button type="button" class="signup-trigger">Get the briefing</button>\n      </div>\n    </div>\n    <a class="masthead__brand" href="/" aria-label="Home Assistant News home">Home Assistant News</a>\n    <p class="masthead__tagline">Reporting the local stack, from radio to automations.</p>\n  </header>\n  <nav class="sectionnav" aria-label="Sections">\n    <div class="sectionnav__inner">\n      <a href="/" class="sectionnav__home">HOME</a>\n      <a href="/ha">HOME ASSISTANT</a>\n      <a href="/matter">MATTER &amp; THREAD</a>\n      <a href="/esphome">ESPHOME</a>\n      <a href="/devices">DEVICES</a>\n      <a href="/energy">ENERGY</a>\n      <a href="/explainers">EXPLAINERS</a>\n      <a href="/feeds" aria-current="page">FEEDS</a>\n      <a href="/about">ABOUT</a>\n    </div>\n  </nav>\n  <main id="main" class="page feeds-page">\n    <div class="sheet">\n      <div class="page-inner wide">\n        <p class="kicker">Outside sources</p>\n        <h1>Feeds</h1>\n        <p class="lede">Headlines from the local-stack sources we follow, grouped by topic. Every link goes to the original. Excerpts are at most 300 characters.</p>\n        <p class="feed-refresh">' + esc(refreshLine) + ' <a href="/feeds.opml">OPML</a></p>\n' + (tabs ? '<nav class="topic-tabs" aria-label="Topics">' + tabs + "</nav>\n" : "") + sections + shelfHtml + '        <section class="sources-block" aria-labelledby="sources-h">\n          <h2 class="kicker" id="sources-h">Sources</h2>\n          <p class="feed-note">The same list a feed reader can import. Each line is the site, the feed, and the last successful check or the error.</p>\n' + sources + '        </section>\n      </div>\n    </div>\n  </main>\n  <footer class="foot">\n    <div class="sheet foot-inner">\n      <span>HA News</span>\n      <span class="sep" aria-hidden="true">\xB7</span>\n      <a href="https://github.com/adamb/hanews">Pipeline on GitHub</a>\n      <span class="sep" aria-hidden="true">\xB7</span>\n      <span>Published weekdays \xB7 Review welcome</span>\n      <span class="sep" aria-hidden="true">\xB7</span>\n      <span>\xA9 2026</span>\n      <span class="sep" aria-hidden="true">\xB7</span>\n      <a href="/advertise">Advertise</a>\n      <p class="host">Hosted target: Cloudflare Pages.</p>\n    </div>\n  </footer>\n' + signupDialog() + '  <script src="/subscribe.js"></script>\n  <script>(function(){var now=Date.now();document.querySelectorAll("time[datetime]").forEach(function(el){var t=Date.parse(el.getAttribute("datetime"));if(!t)return;var d=now-t;if(d<0||d>=864e5)return;if(d<36e5){el.textContent=Math.max(1,Math.round(d/6e4))+" min ago";return;}var h=Math.max(1,Math.round(d/36e5));el.textContent=h+(h===1?" hour ago":" hours ago");});})();</script>\n</body>\n</html>\n';
}
function renderTopicSection(group, items, updating) {
  if (!items.length && !updating) return "";
  let body;
  if (!items.length) {
    body = '<p class="feed-empty">Updating.</p>';
  } else {
    const lead = renderCard(items[0], "lead");
    const rest = items.slice(1).map((item) => renderCard(item, "tile")).join("");
    body = '<div class="topic-grid">' + lead + rest + "</div>";
  }
  return '<section class="topic-sec" id="' + esc(group.id) + '" aria-labelledby="' + esc(group.id) + '-h"><div class="topic-head"><h2 id="' + esc(group.id) + '-h">' + esc(group.name) + '</h2><span class="topic-count">' + (items.length ? items.length + (items.length === 1 ? " story" : " stories") : "") + "</span></div>" + body + "</section>";
}
function renderCard(item, variant) {
  const image = safeImageUrl(item.image || "");
  const when = item.date ? formatAst(item.date, false) : "Seen";
  const stamp = item.date && !Number.isNaN(Date.parse(item.date)) ? item.date : "";
  const excerpt = item.excerpt && variant !== "brief" ? '<p class="card-excerpt">' + esc(item.excerpt) + "</p>" : "";
  const mark = monogram(item.source || "");
  const picture = variant === "brief" ? "" : '<a class="picture" href="' + esc(item.url) + '" rel="noopener noreferrer" tabindex="-1" aria-hidden="true"><span class="ph">' + esc(mark) + "</span>" + (image ? '<img src="' + esc(image) + '" alt="" width="640" height="427" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()">' : "") + "</a>";
  return '<article class="story-card ' + variant + (image ? "" : " noimg") + '">' + picture + '<div class="card-body"><p class="card-meta"><span class="card-src">' + esc(item.source || "") + '</span><time class="card-when"' + (stamp ? ' datetime="' + esc(stamp) + '"' : "") + ">" + esc(when) + '</time></p><h3><a href="' + esc(item.url) + '" rel="noopener noreferrer">' + esc(item.title) + "</a></h3>" + excerpt + "</div></article>";
}
function monogram(name) {
  const words = String(name || "").replace(/^YouTube:\s*/i, "").replace(/^r\//i, "").split(/[^A-Za-z0-9]+/).filter(Boolean);
  const letters = (words[0] ? words[0][0] : "H") + (words[1] ? words[1][0] : words[0] && words[0][1] ? words[0][1] : "");
  return letters.toUpperCase();
}
function renderSource(feed) {
  const site = safeUrl(feed.site_url);
  const feedUrl = safeUrl(readerFeedUrl(feed));
  const name = site ? '<a href="' + esc(site) + '" rel="noopener noreferrer">' + esc(feed.name) + "</a>" : esc(feed.name);
  const feedLink = feedUrl ? '<a href="' + esc(feedUrl) + '" rel="noopener noreferrer">feed</a>' : "feed";
  const via = feed.intake === "arctic-shift" ? ' <span class="sep" aria-hidden="true">\xB7</span> Arctic Shift' : "";
  return "<li>" + name + ' <span class="sep" aria-hidden="true">\xB7</span> ' + feedLink + via + ' <span class="sep" aria-hidden="true">\xB7</span> ' + esc(sourceStatus(feed)) + "</li>";
}
function readerFeedUrl(feed) {
  if (feed && feed.intake === "arctic-shift" && feed.subreddit) {
    return "https://www.reddit.com/r/" + feed.subreddit + "/.rss";
  }
  return feed && feed.feed_url || "";
}
function sourceStatus(feed) {
  if (feed.error === "updating") return "Updating";
  if (feed.ok && feed.items && feed.items.length) {
    return "Last ok " + formatAst(feed.lastOkAt || feed.fetchedAt, true);
  }
  if (feed.ok) return "Last ok " + formatAst(feed.fetchedAt, true) + " \xB7 no items";
  const err = feed.error || "error";
  if (feed.retained && feed.lastOkAt) {
    const kept = "showing items from " + formatAst(feed.lastOkAt, true);
    return feed.stale ? err + " \xB7 stale \xB7 " + kept : err + " \xB7 " + kept;
  }
  return err;
}
function formatAst(iso, withYear) {
  if (!iso) return "Seen";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Seen";
  const options = {
    timeZone: AST,
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  };
  if (withYear !== false) options.year = "numeric";
  const formatted = new Intl.DateTimeFormat("en-US", options).format(date).replace(/[\u202f\u00a0]/g, " ");
  return formatted + " AST";
}
function formatDateline(date) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: AST,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(date);
}
function esc(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, (ch) => {
    if (ch === "&") return "&amp;";
    if (ch === "<") return "&lt;";
    if (ch === ">") return "&gt;";
    if (ch === '"') return "&quot;";
    return "&#39;";
  });
}
function signupDialog() {
  return `  <dialog class="signup-modal" aria-labelledby="signup-modal-title">
    <form class="signup-modal__close" method="dialog">
      <div class="cf-turnstile" data-sitekey="0x4AAAAAAFXNHNNq9PO5vjk5" data-appearance="interaction-only"></div>
      <button type="submit" aria-label="Close">\xD7</button>
    </form>
    <form class="signup-modal__body sub-form" action="/subscribe" method="post">
      <p class="signup-modal__kicker">The Briefing</p>
      <h2 id="signup-modal-title" class="signup-modal__title">Get the HA briefing in your inbox</h2>
      <p class="signup-modal__text">Home Assistant, Matter, Thread, ESPHome and local-first devices \u2014 the daily brief, with signal and primary sources.</p>
      <label class="signup-modal__field">
        <span>Name</span>
        <input type="text" name="name" required autocomplete="name" maxlength="80" placeholder="Name">
      </label>
      <label class="signup-modal__field">
        <span>Email</span>
        <input type="email" name="email" required autocomplete="email" placeholder="you@example.com">
      </label>
      <label class="signup-modal__field">
        <span>Phone</span>
      </label>
      <div class="cf-turnstile" data-sitekey="0x4AAAAAAFXNHNNq9PO5vjk5" data-appearance="interaction-only"></div>
      <button type="submit" class="signup-modal__submit">Subscribe</button>
      <p class="signup-modal__fine">We'll email a confirm link. Unsubscribe anytime.</p>
      <p class="sub-status" role="status"></p>
    </form>
  </dialog>
`;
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
var CACHE_CAP = 2e3;
var PAGE_BYTES = 8e4;
async function attachImages(env, feeds, fetchImpl = fetch) {
  const cache = await readCache(env);
  const now = Date.now();
  const missing = [];
  for (const feed of feeds || []) {
    if (isRedditFeed(feed) || isLowPriorityFeed(feed)) continue;
    for (const item of feed.items || []) {
      if (item.topic === "shelf") continue;
      if (item.image && safeImageUrl(item.image)) continue;
      const cached = cache[item.url];
      if (cached && cached.image) {
        cached.seen = now;
        item.image = cached.image;
        continue;
      }
      if (cached) cached.seen = now;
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
      cache[item.url] = { image: image || "", at: now, seen: now };
      if (image) item.image = image;
    }
  }
  await Promise.all(Array.from({ length: Math.min(OG_CONCURRENCY, batch.length) }, () => worker()));
  await writeCache(env, cache);
  return { lookedUp: batch.length };
}
function isLowPriorityFeed(feed) {
  return !!feed && (feed.priority === "low" || feed.status === "deprioritize");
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
    entries.sort((a, b) => (b[1].seen || b[1].at || 0) - (a[1].seen || a[1].at || 0));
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
    const url = safeImageUrl(content, pageUrl);
    if (url) return url;
  }
  return "";
}

// workers/feeds-refresh/src/index.js
var FEEDS_KEY = "feeds:aggregate";
async function runRefresh(env) {
  const started = Date.now();
  const previous = await readFeedsKv(env);
  const fresh = await refreshFeeds(activeFeeds(feeds_default), { timeoutMs: 8e3, concurrency: 8 });
  const merged = mergeResults(previous, fresh);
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
  const aggregate = prepareAggregate(
    capAggregate({
      refreshedAt: (/* @__PURE__ */ new Date()).toISOString(),
      stale: false,
      freshForMs: aggregateFreshForMs(merged),
      feeds: merged
    })
  );
  if (!env || !env.SUBSCRIBERS || typeof env.SUBSCRIBERS.put !== "function") {
    throw new Error("SUBSCRIBERS KV is not bound");
  }
  await env.SUBSCRIBERS.put(FEEDS_KEY, JSON.stringify(aggregate));
  await env.SUBSCRIBERS.put(FEEDS_HTML_KEY, renderFeedsPage(feeds_default, aggregate));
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
    try {
      const summary = await runRefresh(env);
      console.log(
        "feeds refresh ok=" + summary.ok + " fail=" + summary.failed + " ms=" + summary.ms
      );
    } finally {
      const key = env.NEWSLETTER_KEY?.trim();
      if (key) {
        try {
          const response = await fetch("https://hanews.org/api/newsletter-draft", {
            method: "POST",
            redirect: "manual",
            signal: AbortSignal.timeout(25e3),
            headers: { "x-newsletter-key": key, "Content-Type": "application/json" },
            body: JSON.stringify({ mode: "scheduled" })
          });
          let result;
          try {
            const body = await response.text();
            result = JSON.parse(body);
          } catch {
          }
          const reasons = [
            "disabled",
            "wrong-hour",
            "already-sent",
            "invalid-mode",
            "no-stories",
            "mail-unconfigured",
            "provider-failed",
            "kv-unavailable",
            "unexpected-error"
          ];
          const reason = reasons.includes(result?.reason) ? " reason=" + result.reason : "";
          const sent = typeof result?.sent === "boolean" ? result.sent : "unknown";
          console.log("newsletter status=" + response.status + " sent=" + sent + reason);
        } catch {
          console.log("newsletter check failed");
        }
      }
    }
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
