// Read the site's static page metadata without a DOM or deployment dependencies.
const entities = {
  amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " ",
  mdash: "—", ndash: "–", hellip: "…", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”",
  copy: "©", reg: "®", trade: "™", times: "×", deg: "°", middot: "·", bull: "•",
  euro: "€", pound: "£", plusmn: "±", rarr: "→", eacute: "é",
};

function plain(value) {
  return value.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (raw, key) => {
    if (!key.startsWith("#")) return entities[key.toLowerCase()] ?? raw;
    const code = Number(key.slice(1).replace(/^x/i, "0x"));
    return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff)
      ? String.fromCodePoint(code) : raw;
  }).replace(/\s+/g, " ").trim();
}

function required(value, file, field) {
  const text = plain(value || "");
  if (!text) throw new Error(`${file}: missing or empty ${field}`);
  return text;
}

export function briefHeadline(html, file) {
  const heading = html.match(/<h2\b[^>]*>(.*?)<\/h2>/is)?.[1];
  return required(heading?.replace(/<[^>]+>/g, ""), file, "brief headline (h2)");
}

export function guideMetadata(html, file) {
  const title = required(html.match(/<title\b[^>]*>(.*?)<\/title>/is)?.[1], file, "title")
    .replace(/ — HA News$/, "");
  const meta = new Map();
  const images = [];
  for (const [, tag, attributes] of html.matchAll(/<(meta|img)\b((?:"[^"]*"|'[^']*'|[^'">])*)>/gi)) {
    const attrs = {};
    for (const [, key, double, single, bare] of attributes.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
      attrs[key.toLowerCase()] = double ?? single ?? bare;
    }
    if (tag.toLowerCase() === "img") {
      if (attrs.src) images.push(plain(attrs.src));
    } else if (attrs.content) {
      meta.set((attrs.name || attrs.property || "").toLowerCase(), attrs.content);
    }
  }
  if (meta.has("og:image")) images.unshift(plain(meta.get("og:image")));
  return { title, description: required(meta.get("description"), file, "meta description"), images };
}
