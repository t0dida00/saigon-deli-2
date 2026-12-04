// Checks content sent by /admin before it is saved. The editor is open (no login), so this is the guard:
// - the content must have the same shape as src/content.json (same keys and types; lists may grow),
// - no HTML: "<" and ">" are removed from every text,
// - values that end up in links or image addresses must look like what they are.
const MAX_TEXT = 5000;
const MAX_ITEMS = 200;

const PHOTO = /^$|^[a-z0-9-]{1,80}$|^\/media\/[0-9a-f]{20}\.(jpg|png|webp)$/;
// path (with [] for any list index) → rule; a rule returns an error message or null
const RULES = [
  [/^site\.social\.\w+$/, (v) => /^(https?:\/\/[^\s"'<>]+|#)$/.test(v) ? null : "links must start with https:// (or be #)"],
  [/^site\.email$/, (v) => /^[^\s"'<>@]+@[^\s"'<>@]+\.[^\s"'<>@]+$/.test(v) ? null : "not a valid email"],
  [/^site\.phone$/, (v) => /^[+\d\s()-]{3,30}$/.test(v) ? null : "phone numbers may only use digits, +, spaces, ( ) and -"],
  [/^(tour\[\]|weekly\[\]\[\]|menu\.sections\[\]\.items\[\])\.photo$|^home\.(heroPhotos|introPhotos)\[\]$|^pagePhotos\./, (v) => PHOTO.test(v) ? null : "not a valid photo"],
  [/^menu\.sections\[\]\.id$/, (v) => /^$|^[a-z0-9-]{1,40}$/.test(v) ? null : "id may only use a-z, 0-9 and -"],
  [/^menu\.sections\[\]\.items\[\]\.price$/, (v) => /^\d{1,4}(\.\d{1,2})?( \/ \d{1,4}(\.\d{1,2})?)?$/.test(v) ? null : "price like 13.90 (with a dot)"],
  [/^menu\.sections\[\]\.items\[\]\.tags\[\]$/, (v) => v === "VE" || v === "★" ? null : "not a valid tag"],
  [/^tour\[\]\.colors\[\]$/, (v) => /^#[0-9a-fA-F]{6}$/.test(v) ? null : "not a valid colour"],
  [/^recipes\.sections\[\]\.video\.yt$/, (v) => /^$|^[A-Za-z0-9_-]{11}$/.test(v) ? null : "YouTube video id: the 11 characters after v= in the link"],
  [/^promo\.until$/, (v) => /^$|^\d{4}-\d{2}-\d{2}$/.test(v) ? null : "date as YYYY-MM-DD"],
  [/^gift\.(amounts\[\]|start|min|max)$/, (v) => Number.isInteger(v) && v > 0 && v <= 10000 ? null : "amounts are whole numbers from 1 to 10000"],
];
// lists whose length is fixed by the page layout
const FIXED = { weekly: 5, "home.heroPhotos": 3, "home.introPhotos": 3, "home.fi.intro": 3, "home.en.intro": 3, "site.hours": 7, "home.fi.h1Lines": 2, "home.en.h1Lines": 2, "tour[].colors": 2 };

const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
// combines reference items so an empty list in one item (e.g. a dish without allergens) does not hide the shape of another's
function mergeRef(a, b) {
  if (isObj(a) && isObj(b)) {
    const out = { ...a };
    for (const k of Object.keys(b)) out[k] = k in a ? mergeRef(a[k], b[k]) : structuredClone(b[k]);
    return out;
  }
  if (Array.isArray(a) && Array.isArray(b)) return a.length ? a : structuredClone(b);
  return a === undefined || a === null ? structuredClone(b) : a;
}

function walk(value, ref, path, gpath) {
  const fixed = FIXED[gpath];
  if (gpath === "site.hours[]") {
    if (value === null) return { value };
    if (!Array.isArray(value) || value.length !== 2 || !value.every((h) => Number.isInteger(h) && h >= 0 && h <= 24) || value[0] >= value[1]) {
      return { error: `${path}: invalid opening hours` };
    }
    return { value: [...value] };
  }
  if (Array.isArray(ref)) {
    if (!Array.isArray(value)) return { error: `${path}: expected a list` };
    if (value.length > MAX_ITEMS) return { error: `${path}: too many items` };
    if (fixed !== undefined && value.length !== fixed) return { error: `${path}: needs exactly ${fixed} items` };
    // a tuple (items of different kinds, e.g. combo text: [paragraph, [[label, value], …]]): same length, item by item
    const kind = (x) => (Array.isArray(x) ? "list" : x === null ? "null" : typeof x);
    if (ref.length > 1 && new Set(ref.map(kind)).size > 1 && !ref.includes(null)) {
      if (value.length !== ref.length) return { error: `${path}: needs exactly ${ref.length} items` };
      const out = [];
      for (let i = 0; i < ref.length; i++) {
        const r = walk(value[i], ref[i], `${path}[${i}]`, `${gpath}[${i}]`);
        if (r.error) return r;
        out.push(r.value);
      }
      return { value: out };
    }
    // items are checked against the first reference item that has the richest shape
    const objs = ref.filter(isObj);
    const itemRef = objs.length ? objs.reduce(mergeRef, {}) : ref.find((r) => r !== null && !(Array.isArray(r) && r.length === 0)) ?? ref[0];
    const out = [];
    for (let i = 0; i < value.length; i++) {
      if (itemRef === undefined) {
        // reference list is empty (e.g. tags): only plain texts are allowed
        if (typeof value[i] !== "string") return { error: `${path}[${i}]: expected text` };
      }
      const r = walk(value[i], itemRef === undefined ? "" : itemRef, `${path}[${i}]`, `${gpath}[]`);
      if (r.error) return r;
      out.push(r.value);
    }
    return { value: out };
  }
  if (isObj(ref)) {
    if (!isObj(value)) return { error: `${path}: expected an object` };
    for (const k of Object.keys(value)) if (!(k in ref)) return { error: `${path}.${k}: unknown field` };
    const out = {};
    for (const k of Object.keys(ref)) {
      if (!(k in value)) return { error: `${path}.${k}: missing` };
      const r = walk(value[k], ref[k], `${path}.${k}`, gpath ? `${gpath}.${k}` : k);
      if (r.error) return r;
      out[k] = r.value;
    }
    return { value: out };
  }
  const rule = RULES.find(([re]) => re.test(gpath));
  if (typeof ref === "string") {
    if (typeof value !== "string") return { error: `${path}: expected text` };
    if (value.length > MAX_TEXT) return { error: `${path}: text too long` };
    const clean = value.replace(/<[^>]*>/g, "").replace(/[<>]/g, "").trim();
    const err = rule && rule[1](clean);
    return err ? { error: `${path}: ${err}` } : { value: clean };
  }
  if (typeof ref === "number") {
    if (typeof value !== "number" || !Number.isFinite(value)) return { error: `${path}: expected a number` };
    const err = rule && rule[1](value);
    return err ? { error: `${path}: ${err}` } : { value };
  }
  if (typeof ref === "boolean") return typeof value === "boolean" ? { value } : { error: `${path}: expected true/false` };
  if (ref === null) return value === null ? { value } : { error: `${path}: invalid` };
  return { error: `${path}: invalid` };
}

/** { content } (cleaned) or { error } */
export function checkContent(value, defaults) {
  const r = walk(value, defaults, "content", "");
  if (r.error) return { error: `Invalid content: ${r.error.replace(/^content\./, "")}` };
  const c = r.value;
  if (c.gift.min > c.gift.max) return { error: "Gift card: the minimum amount is larger than the maximum." };
  return { content: c };
}
