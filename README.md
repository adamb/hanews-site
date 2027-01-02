# hanews-site

Live static site + Pages Functions for [hanews.org](https://hanews.org) (Home Assistant News).

## Editing guides, briefs and static pages

Copy an existing content page when adding a new one. Edit the metadata above
`<!-- Shared assets -->` and the markup between `<!-- Page content -->` and
`<!-- End page content -->`. Keep all three comments intact. The build regenerates the surrounding layout
and wraps tables for horizontal scrolling. See [the brief instructions](HANDOFF.md)
for the story format.
The shared assets include versioned icon links from `functions/_favicons.js`.
Keep the standalone `index.html` and `_probe.html` links in sync. After editing
`favicon.svg`, run `python3 scripts/build-icons.py` with PyGObject and librsvg,
then bump the icon URLs in the links and `site.webmanifest`.

Link newsletter calls to action to `#subscribe`.

Run `node scripts/build-guides.mjs` after changes to content or shared components.
Commit the updated pages, guide catalog and archive together. Run
`node --test scripts/*.mjs` to check that generated markup is current.

## Deploy

- **Primary:** push / merge to `main` → GitHub Action `Deploy to Cloudflare Pages` runs `wrangler pages deploy` into the existing Pages project **`hanews`** (custom domains `hanews.org` / `www.hanews.org`, KV, and secrets stay on that project).
- Cloudflare cannot attach a Git source to a Direct Upload project, so production stays on `hanews` with CI instead of a native Pages↔Git link.
- **Break-glass (local):**  
  `CLOUDFLARE_ACCOUNT_ID=47fc5188afc9aa2306c4f30dc9e3cc30 npx wrangler@3 pages deploy . --project-name=hanews`

Do not change DNS or custom domains from this repo. Secrets (`ADMIN_PASSWORD`, `GA_MEASUREMENT_ID`, `IMPROVMX_API_KEY`, `OLLAMA_API_KEY`) live in the Pages project, not in git.

## Layout

- Root HTML/CSS/JS — newspaper pages and weekday briefs
- On `/`, signup follows all stories and both news shelves. `#our-guides` (including Past briefs) comes last. Empty or unknown topics fall back to the front page, except Videos, which keeps its own empty view. Topic and Videos views link back to `/#our-guides` and end with signup.
- On `/feeds`, Pages removes guide inserts from stored and fallback HTML while keeping the separate Videos section after the news topics and its `#videos` link. Signup follows the shelves and precedes Sources.
- `functions/` — Pages Functions (`/subscribe`, `/confirm`, `/admin`, `/feeds`, GA)
- `data/feeds.json` — vetted source list. The hourly `hanews-feeds-refresh` Worker (`workers/feeds-refresh/`) writes the aggregate to `feeds:aggregate` and the rendered feed page to `feeds:html:v6` in the SUBSCRIBERS KV namespace. Pages read KV only.
- Four Discourse showcase categories supply the collapsed “From the forums” shelf on the front page and `/feeds`. The Worker selects up to four projects per category from the monthly top listing and displays them newest first. Posts must be at most 30 days old and have three original-post likes, or two with 300 views. When original-post likes are unavailable, the minimum is five thread likes, or three with 300 views. The Worker skips pinned, archived, hidden and non-regular topics, obvious questions and support threads. During transient failures, only previously vetted posts that still qualify can appear. Newsletter drafts exclude forum posts, including past picks.
- `images/`, `shots/` — static assets
- `wrangler.toml` — local/Pages config (KV binding `SUBSCRIBERS`)

The Python intelligence pipeline remains in a separate repo: [adamb/hanews](https://github.com/adamb/hanews).

## Search Console reporting

`scripts/gsc_report.py` pulls Google Search Console data (clicks, impressions,
CTR, average position, top queries, top pages, sitemap submitted-vs-indexed) for
the last 28 days, ending 3 days back because Search Console data lags ~2-3 days.
`scripts/gsc_oauth.py` is the one-time, read-only authorization helper.

- Scope: `https://www.googleapis.com/auth/webmasters.readonly` only.
- Token: `~/.hermes/profiles/hanews/gsc-token.json` (mode 0600, outside this
  repo; `gsc-token*.json` is git-ignored). Never commit a token or client secret.
- Property matching tries `https://hanews.org/`, `https://hanews.org`, then
  `sc-domain:hanews.org`, so the script works with either property type.
- Authorize: `python3 scripts/gsc_oauth.py --serve --hours 72 --report-after`
  then open the printed URL through an SSH tunnel to the callback port
  (`ssh -N -L <port>:127.0.0.1:<port> <vps>`; the listener prints the port).
- **Publish the OAuth app** (Cloud Console → APIs & Services → OAuth consent
  screen → *Publish app*). While the consent screen is in **Testing**, Google
  expires the grant — refresh token included — 7 days after consent, which
  kills any unattended reporting. Publishing is free and needs no verification
  for a handful of users; the only cost is the "unverified app" warning.
- Check the grant: `python3 scripts/gsc_oauth.py --status`.
- Weekly: the hanews cron job `hanews-weekly-search-console` runs
  `gsc_report.py --json` and posts a short digest to bot-chat (Mondays).
  The daily progress report folds the same numbers into its SEO section.

