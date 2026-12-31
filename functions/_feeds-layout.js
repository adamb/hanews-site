import { footer, masthead, mastheadAssets } from "./_masthead.js";
import { signup, signupAssets } from "./_signup.js";
import { renderFeedsPage } from "./_feeds.js";

// The hourly Worker stores a full document. Keep its metadata and main content,
// but let Pages own the shell, including scripts and relative timestamps.
function wrapFeeds(html) {
  const head = html.match(/<head>([\s\S]*?)<\/head>/i);
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  if (!head || !main) return null;

  const metadata = head[1]
    .replace(/<link\b[^>]*rel="stylesheet"[^>]*>/gi, "")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "").trim();
  const content = main[1]
    .replace("<h1>Feeds</h1>", '<div class="library-title"><h2>Feeds</h2></div>')
    .replace('class="topic-tabs"', 'class="topic-tabs filters"')
    .replaceAll('class="topic-grid', 'class="grid topic-grid')
    .replaceAll('class="picture"', 'class="picture photo"')
    .replaceAll('class="card-meta"', 'class="card-meta meta"')
    .replaceAll('class="topic-head"><h2', 'class="topic-head"><h2 class="rule"')
    .replace('class="feed-shelf"', 'class="feed-shelf shelf"')
    .replace('class="kicker" id="sources-h"', 'class="rule" id="sources-h"');

  return `<!doctype html>
<html lang="en"><head>
${metadata}
${mastheadAssets}
<link rel="stylesheet" href="/feeds.css">
${signupAssets}
</head><body class="magazine">
<a class="skip" href="#main">Skip to content</a>
${masthead().replace('href="/feeds"', 'href="/feeds" aria-current="page"')}
<main id="main" class="wrap feeds-page">
${content}
${signup()}
</main>
${footer()}
</body></html>`;
}

export function renderFeedsLayout(catalog, aggregate, html) {
  return (html && wrapFeeds(html)) || wrapFeeds(renderFeedsPage(catalog, aggregate));
}
