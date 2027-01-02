import { faviconLinks } from "./_favicons.js";
import { icon } from "./_icons.js";

// Bump when changing the shared header assets and run node scripts/build-guides.mjs.
export const assetRevision = "20270102a";
const styles = `${faviconLinks}
<link rel="stylesheet" href="/home.css?v=${assetRevision}">
<link rel="stylesheet" href="/guides.css?v=${assetRevision}">`;
const controls = `<script src="/home.js?v=${assetRevision}" defer></script>`;
export const contentStyle = `<link rel="stylesheet" href="/content.css?v=${assetRevision}">`;
export const mastheadAssets = `${styles}
<script src="/ga.js" defer></script>
${controls}`;
// Subscriber URLs can contain email addresses and tokens. Keep analytics off them.
export const subscriberAssets = `${styles}
${controls}
${contentStyle}`;

export function masthead(archive = false, subscribePath = "") {
  return `<header><div class="wrap mast">
<h1><a href="/">${icon("home")}HA News</a></h1>
<button type="button" hidden id="menu" aria-label="Site navigation" aria-expanded="false" aria-controls="sections">${icon("menu")}${icon("close")}</button>
<nav id="sections" aria-label="Main">
<a href="/explainers"${archive ? ' aria-current="page"' : ""}>Guides</a>
<a href="/feeds">Feeds</a><a href="/about">About</a><a href="/advertise">Advertise</a>
</nav>
<button type="button" hidden id="theme" aria-label="Dark mode">${icon("moon")}${icon("sun")}</button>
<a class="primary" href="${subscribePath}#subscribe">${icon("mail")} Subscribe</a>
</div></header>`;
}

export function footer(updated = "") {
  return `<footer class="wrap"><a href="/">hanews.org</a>${updated}<a href="/explainers">Guides</a><a href="/about">About</a><a href="/advertise">Advertise</a><a href="/feeds">All feeds</a></footer>`;
}
