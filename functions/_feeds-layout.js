import { assetRevision, footer, masthead, mastheadAssets } from "./_masthead.js";
import { signup, signupAssets } from "./_signup.js";
import { fallbackFeedsResponse, finish, placeholderAggregate, renderFeedsPage, SHORT_CACHE } from "./_feeds.js";

function addRule(tag) {
  if (!/\sclass=/.test(tag)) return tag.replace("<h2", '<h2 class="rule"');
  return tag.replace(/(\sclass=)(["'])(.*?)\2/, (attr, prefix, quote, classes) =>
    classes.split(/\s+/).includes("rule") ? attr : prefix + quote + classes + " rule" + quote);
}

// The hourly Worker stores a full document. Keep its metadata and main content,
// but let Pages own the shell, including scripts and relative timestamps.
function wrapFeeds(html) {
  const head = html.match(/<head>([\s\S]*?)<\/head>/i);
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  if (!head || !main) return null;

  const metadata = head[1]
    .replace(/<link\b[^>]*rel=["'](?:stylesheet|icon|apple-touch-icon|manifest)["'][^>]*>/gi, "")
    .replace(/<script\b([^>]*)>[\s\S]*?<\/script>/gi, (script, attrs) =>
      /\stype=["']application\/ld\+json["']/i.test(attrs) ? script : "").trim();
  // Apply the same listing rules to stored documents and KV fallbacks.
  const content = main[1]
    .replace(/<section\b[^>]*\bid=["'](?:our-guides|videos)["'][^>]*>[\s\S]*?<\/section>/gi, "")
    .replaceAll('href="#videos"', 'href="/?topic=videos"')
    .replaceAll('href="#our-guides"', 'href="/#our-guides"')
    .replace('class="topic-tabs"', 'class="topic-tabs filters"')
    .replaceAll('class="topic-grid', 'class="grid topic-grid')
    .replaceAll('class="picture"', 'class="picture photo"')
    .replaceAll('class="card-meta"', 'class="card-meta meta"')
    .replace(/(<div class="topic-head">\s*)(<h2\b[^>]*>)/g, (_, start, tag) => start + addRule(tag))
    .replaceAll('class="feed-shelf"', 'class="feed-shelf shelf"')
    .replace('class="kicker" id="sources-h"', 'class="rule" id="sources-h"');

  const sources = content.indexOf('<section class="sources-block"');
  const body = sources < 0 ? content + signup()
    : content.slice(0, sources) + signup() + content.slice(sources);

  return `<!doctype html>
<html lang="en"><head>
${metadata}
${mastheadAssets}
<link rel="stylesheet" href="/feeds.css?v=${assetRevision}">
${signupAssets}
</head><body class="magazine">
<a class="skip" href="#main">Skip to content</a>
${masthead().replace('href="/feeds"', 'href="/feeds" aria-current="page"')}
<main id="main" class="wrap feeds-page">
${body}
</main>
${footer()}
</body></html>`;
}

export function renderFeedsLayout(catalog, aggregate, html) {
  return (html && wrapFeeds(html)) || wrapFeeds(renderFeedsPage(catalog, aggregate));
}

export function fallbackFeedsLayout(request, catalog) {
  try {
    const html = renderFeedsLayout(catalog, placeholderAggregate(catalog));
    return finish(request, html, "text/html; charset=utf-8", SHORT_CACHE, "empty");
  } catch {
    return fallbackFeedsResponse(request, catalog);
  }
}
