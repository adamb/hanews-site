export const practical = /\b(how to|fix|build|setup|set up|guide|tips?|ways|workarounds?|review|best|worth|repair|install|avoid|upgrade|restore|troubleshoot|reflash)\b/i;
export const industry = /\b(year in review|release (notes|party)|changelog|earnings|funding round|acquisition|press release|market report|firmware release)\b|^v?\d+\.\d+\.\d+\b/i;
export const excludedRadio = /zig[\s-]*bee|\bz[\s\p{Pd}]*wave|\b(?:z2m|zha)\b/iu;

// Shorts never qualify, even for integrations.
export function isShort({ title, url }) {
  if (/#shorts?\b/i.test(title)) return true;
  try {
    return /\/shorts\//i.test(new URL(url).pathname);
  } catch {
    return false;
  }
}

const kitchenBrand = /\b(?:keurig|nespresso|breville|de['’ ]?longhi|cuisinart|mr\.?[ -]?coffee|ninja[ -]+(?:creami|luxe|dual[ -]?brew))\b/i;
const appliance = /\b(?:coffee[ -]?(?:makers?|machines?|systems?|grinders?)|espresso|air[ -]?fryers?|instant[ -]?pots?|electric kettles?|ice[ -]?makers?|(?:slow|pressure) cookers?|microwave ovens?)\b/i;
// Blender, recipes and cooking also appear in software and hardware titles.
const kitchenContext = /\b(?:(?:kitchen|countertop|immersion)[ -]+(?:blenders?|toasters?)|kitchen[ -]+gadgets?|toaster ovens?|cooking (?:recipes?|breakfast|lunch|dinner))\b/i;
const integration = /\b(?:home[ -]?assistant|smart[ -]?home|esphome|esp32|mqtt|automations?|smart[ -]?plugs?|sensors?|robot vacuums?|floor mops?|matter|homekit|node[ -]?red)\b/i;
const technical = /\b(?:networking|unifi|openwrt|security cameras?|solar|batter(?:y|ies)|energy|diy|home[ -]?lab|docker|proxmox|linux|nas|3d[ -]?print(?:ing|ed|ers?)?|raspberry pi|open[ -]?source)\b/i;

export function excludedVideo(item) {
  if (isShort(item)) return true;
  const { title } = item;
  return (kitchenBrand.test(title) || appliance.test(title) || kitchenContext.test(title)) &&
    !integration.test(title) && !technical.test(title);
}
