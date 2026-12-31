// Bump when changing the shared header assets and run node scripts/build-guides.mjs.
export const assetRevision = "20261230b";
const styles = `<link rel="stylesheet" href="/home.css?v=${assetRevision}">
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
<h1><a href="/"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 11 12 2l10 9v10H2Z M12 21V11m0 6-5-5m5 4 5-5"/></svg>HA News</a></h1>
<button type="button" hidden id="menu" aria-label="Site navigation" aria-expanded="false" aria-controls="sections"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 5h18M3 12h18M3 19h18"/></svg></button>
<nav id="sections" aria-label="Main">
<a href="/explainers"${archive ? ' aria-current="page"' : ""}>Guides</a>
<a href="/feeds">Feeds</a><a href="/about">About</a><a href="/advertise">Advertise</a>
</nav>
<button type="button" hidden id="theme" aria-label="Dark mode"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 2v20A10 10 0 0 0 12 2"/></svg></button>
<a class="primary" href="${subscribePath}#subscribe"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 5h20v14H2z M2 6l10 8L22 6"/></svg> Subscribe</a>
</div></header>`;
}

export function footer(updated = "") {
  return `<footer class="wrap"><a href="/">hanews.org</a>${updated}<a href="/explainers">Guides</a><a href="/about">About</a><a href="/advertise">Advertise</a><a href="/feeds">All feeds</a></footer>`;
}
