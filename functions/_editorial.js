export const practical = /\b(how to|fix|build|setup|set up|guide|tips?|ways|workarounds?|review|best|worth|repair|install|avoid|upgrade|restore|troubleshoot|reflash)\b/i;
export const industry = /\b(year in review|release (notes|party)|changelog|earnings|funding round|acquisition|press release|market report|firmware release)\b|^v?\d+\.\d+\.\d+\b/i;
export const excludedRadio = /zig[\s-]*bee|\bz[\s\p{Pd}]*wave|\b(?:z2m|zha)\b/iu;

// Call only after validating the URL. Shorts never qualify, even for integrations.
export function isShort({ title, url }) {
  return /#shorts?\b/i.test(title) || /\/shorts\//i.test(new URL(url).pathname);
}

const kitchenVideo = /\b(?:keurig|nespresso|coffee[ -]?(?:makers?|machines?)|espresso|air[ -]?fryers?|blenders?|cooking|recipes?|instant[ -]?pots?|toasters?|kitchen[ -]+gadgets?)\b/i;
const integration = /\b(?:home[ -]?assistant|smart[ -]?home|esphome|esp32|mqtt|automations?|smart[ -]?plugs?|sensors?|energy monitoring|robot vacuums?|floor mops?)\b/i;

export function excludedVideo(item) {
  return isShort(item) || (kitchenVideo.test(item.title) && !integration.test(item.title));
}
