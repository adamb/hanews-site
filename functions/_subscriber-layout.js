import { footer, masthead, subscriberAssets } from "./_masthead.js";

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function subscriberLayout(title, action, heading, message) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="robots" content="noindex, nofollow">
${subscriberAssets}
</head>
<body class="magazine">
<a class="skip" href="#main">Skip to content</a>
${masthead(false, "/")}
<main id="main" class="wrap">
<div class="prose">
<p class="kicker">${escapeHtml(action)}</p>
<h1>${escapeHtml(heading)}</h1>
<p class="lede">${escapeHtml(message)}</p>
<p><a href="/">Back to the homepage</a></p>
</div>
</main>
${footer()}
</body>
</html>
`;
}
