// Saigon Deli content editor (/admin). No login (the owner's choice): the Worker checks everything sent.
// The page loads the content (GET /api/content), edits it in memory, and Publish sends it back
// (POST /api/publish). The site then shows it within about a minute.
//
// Each tab is a list of sections; each section a list of fields. A field's `path` points into the content:
//   "site.phone", "home.{lang}.sub" ({lang} = one input per language, FI and EN side by side),
//   "menu.sections.{i}.items.{j}.price" ({i}, {j} = the item of the list(s) around it).
// A list's `path` names its array; with {lang} the FI and EN arrays are added to, moved and removed together.

const LANGS = [["fi", "FI"], ["en", "EN"]];
const $ = (s, el = document) => el.querySelector(s);
const h = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "class") el.className = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(kid));
  return el;
};

// replaceChildren without the empty slots (null, false)
const put = (el, ...kids) => el.replaceChildren(...kids.flat().filter((k) => k != null && k !== false));

/* ---------- content state ---------- */
let content = null;     // what is being edited
let savedText = "";     // what is live, to tell if there are changes
let tab = location.hash.slice(1) || "info";
const openItems = new Set(); // list items left open, by path

const split = (path) => path.split(".").map((k) => (/^\d+$/.test(k) ? Number(k) : k));
const getP = (path) => split(path).reduce((o, k) => (o == null ? o : o[k]), content);
const setP = (path, v) => {
  const keys = split(path);
  const last = keys.pop();
  keys.reduce((o, k) => o[k], content)[last] = v;
  changed();
};
const fill = (tpl, ctx, lang) => (typeof tpl === "object" ? tpl[lang] : tpl).replace(/\{(\w+)\}/g, (_, k) => (k === "lang" ? lang : ctx[k]));
const isBi = (path) => typeof path === "object" || path.includes("{lang}");
const other = (lang) => (lang === "fi" ? "en" : "fi");

/* ---------- schema ---------- */
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const txt = (label, path, o = {}) => ({ t: "text", label, path, ...o });
const area = (label, path, o = {}) => ({ t: "area", label, path, ...o });
const photo = (label, path, o = {}) => ({ t: "photo", label, path, ...o });
const plain = (v) => String(v || "").replace(/&nbsp;/g, " ");

const TABS = [
  { id: "info", label: "Restaurant info", sections: [
    { h: "Contact", fields: [
      txt("Restaurant name", "site.name"),
      txt("Address", "site.address"),
      txt("Address for Google Maps", "site.mapsQuery", { hint: "Used for the map and the Map button, e.g. Hallituskatu 31, Oulu" }),
      txt("Phone", "site.phone", { hint: "E.g. +358 40 123 4567" }),
      txt("Email", "site.email", { hint: "Receives booking requests" }),
    ] },
    { h: "Opening hours", fields: [
      { t: "hours", path: "site.hours" },
      txt("Opening hours line in the footer", "ui.{lang}.footerOpen", { hint: "Remember to update this line when you change the hours above." }),
    ] },
    { h: "Social media", fields: [
      txt("Instagram", "site.social.instagram", { hint: "Full link https://… or # if there is none yet" }),
      txt("Facebook", "site.social.facebook"),
      txt("TikTok", "site.social.tiktok"),
    ] },
  ] },

  { id: "banner", label: "Offer banner", sections: [
    { h: "Top-of-page banner", fields: [
      { t: "bool", label: "Show the banner on the website", path: "promo.enabled" },
      txt("Text", "promo.{lang}.text"),
      txt("Link text (goes to the Offers page)", "promo.{lang}.link"),
      { t: "date", label: "Show until (last day)", path: "promo.until", hint: "Leave empty for no end date. After this day the banner hides itself." },
      { t: "note", text: "Guests who closed the banner (×) won't see it again until you change its text." },
    ] },
  ] },

  { id: "home", label: "Home page", sections: [
    { h: "Top of page", fields: [
      txt("Small line above the title", "home.{lang}.overline"),
      txt("Title, line 1", "home.{lang}.h1Lines.0"),
      txt("Title, line 2", "home.{lang}.h1Lines.1"),
      area("Intro text", "home.{lang}.sub"),
      { t: "row", fields: [photo("Left photo", "home.heroPhotos.0"), photo("Centre photo", "home.heroPhotos.1"), photo("Right photo", "home.heroPhotos.2")] },
    ] },
    { h: "Three intro blocks", fields: [
      { t: "list", path: "home.{lang}.intro", fixed: true, title: (c) => plain(getP(`home.en.intro.${c.i}.h`)) || `Block ${c.i + 1}`, fields: [
        txt("Title", "home.{lang}.intro.{i}.h"),
        area("Paragraph 1", "home.{lang}.intro.{i}.p.0"),
        area("Paragraph 2", "home.{lang}.intro.{i}.p.1"),
        photo("Photo", "home.introPhotos.{i}"),
        txt("Photo description (shown without a photo)", "home.{lang}.intro.{i}.ph"),
      ] },
    ] },
    { h: "Featured dishes", note: "The home page shows the first 6 dishes. Use ↑ ↓ to change the order.", fields: [
      { t: "list", path: "tour", add: "Add dish", title: (c) => plain(getP(`tour.${c.i}.en`)) || "New dish",
        blank: () => ({ en: "", enLine: "", fi: "", fiLine: "", photo: "", colors: ["#e9b24f", "#8a3b22"] }), fields: [
        txt("Name", { fi: "tour.{i}.fi", en: "tour.{i}.en" }),
        txt("Description", { fi: "tour.{i}.fiLine", en: "tour.{i}.enLine" }),
        photo("Photo", "tour.{i}.photo"),
      ] },
    ] },
    { h: "Quote", fields: [area("Quote", "home.{lang}.quote.q"), txt("Said by", "home.{lang}.quote.by")] },
    { h: "Contact section at the bottom", fields: [txt("Title", "home.{lang}.visitH"), area("Paragraph", "home.{lang}.visitP")] },
    { h: "Google (SEO)", fields: [txt("Page title", "home.{lang}.title"), area("Description", "home.{lang}.desc")] },
  ] },

  { id: "combo", label: "Combo page", sections: [
    { h: "Combo", note: "Shown on its own page: /combo (FI) and /en/combo (EN).", fields: [
      txt("Title", "home.{lang}.storyH", { hint: "The big heading at the top of the page." }),
      area("Intro paragraph", "home.{lang}.story.0", { hint: "Under the heading; also used as the Google description." }),
      { t: "list", label: "Ordering details (bullet points)", path: "home.{lang}.story.1", add: "Add line", compact: true,
        title: (c) => plain(getP(`home.en.story.1.${c.i}.0`)) || "New line", blank: () => ["", ""], fields: [
        txt("Label", "home.{lang}.story.1.{i}.0"), txt("Text", "home.{lang}.story.1.{i}.1", { hint: "Separate parts with a comma and a space to show them as bullet points (3,99 € stays as it is)." }),
      ] },
    ] },
    { h: "This week's menu", fields: [
      txt("Title", "home.{lang}.signatureH"),
      txt("Note", "home.{lang}.signatureNote"),
      { t: "list", path: "weekly", fixed: true, title: (c) => `${DAYS[c.i]}: ${getP(`weekly.${c.i}`).map((d) => d.vi).filter(Boolean).join(" / ") || "no dishes yet"}`, fields: [
        { t: "list", path: "weekly.{i}", add: "Add new dish",
          // or copy a dish from the menu: Vietnamese name, FI/EN name as the line under it, photo
          fromMenu: (it) => ({ vi: it.vi || it.en, fi: it.fi, en: it.en, photo: it.photo }), title: (c) => getP(`weekly.${c.i}.${c.j}.vi`) || "New dish", idx: "j",
          blank: () => ({ vi: "", fi: "", en: "", photo: "" }), fields: [
          txt("Dish name (Vietnamese)", "weekly.{i}.{j}.vi"),
          txt("Description", { fi: "weekly.{i}.{j}.fi", en: "weekly.{i}.{j}.en" }),
          photo("Photo", "weekly.{i}.{j}.photo", { hint: "Without a photo, a phở bowl icon is shown." }),
        ] },
      ] },
    ] },
  ] },

  { id: "menu", label: "Menu", sections: [
    { h: "Menu page header", fields: [txt("Title", "menu.{lang}.h1"), area("Intro text", "menu.{lang}.tagline"), area("Note at the end of the menu", "menu.{lang}.note")] },
    { h: "Menu sections", note: "Each section is a tab in the menu's category bar. Open a section to edit its dishes.", fields: [
      { t: "list", path: "menu.sections", add: "Add section", title: (c) => `${getP(`menu.sections.${c.i}.en`) || "New section"} · ${getP(`menu.sections.${c.i}.items`).length} dishes`,
        blank: () => ({ id: "", fi: "", en: "", lead: { fi: "", en: "" }, items: [] }), fields: [
        txt("Section name", { fi: "menu.sections.{i}.fi", en: "menu.sections.{i}.en" }),
        txt("Line under the section name", { fi: "menu.sections.{i}.lead.fi", en: "menu.sections.{i}.lead.en" }),
        { t: "list", label: "Dishes", path: "menu.sections.{i}.items", add: "Add dish", idx: "j",
          title: (c) => { const it = getP(`menu.sections.${c.i}.items.${c.j}`); return `${it.vi || it.en || "New dish"}${it.price ? ` · ${it.price.replace(".", ",")} €` : ""}${it.best ? " · ★ Best seller" : ""}`; },
          blank: () => ({ en: "", fi: "", vi: "", descEn: "", descFi: "", price: "13.90", sizeEn: "", sizeFi: "", tags: [], photo: "", best: false }), fields: [
          txt("Vietnamese name", "menu.sections.{i}.items.{j}.vi"),
          txt("Name", { fi: "menu.sections.{i}.items.{j}.fi", en: "menu.sections.{i}.items.{j}.en" }),
          area("Description", { fi: "menu.sections.{i}.items.{j}.descFi", en: "menu.sections.{i}.items.{j}.descEn" }),
          { t: "row", fields: [
            txt("Price (€)", "menu.sections.{i}.items.{j}.price", { hint: "Use a dot: 13.90" }),
            txt("Portion", { fi: "menu.sections.{i}.items.{j}.sizeFi", en: "menu.sections.{i}.items.{j}.sizeEn" }, { hint: "E.g. 3 kpl / 3 pcs" }),
          ] },
          { t: "row", fields: [
            { t: "bool", label: "Best seller", path: "menu.sections.{i}.items.{j}.best" },
            { t: "tag", label: "Vegan (VE)", path: "menu.sections.{i}.items.{j}.tags", value: "VE" },
            { t: "tag", label: "House special (★)", path: "menu.sections.{i}.items.{j}.tags", value: "★" },
          ] },
          photo("Photo", "menu.sections.{i}.items.{j}.photo", { hint: "Dishes with a photo also appear in the Gallery." }),
        ] },
      ] },
    ] },
  ] },

  { id: "recipes", label: "Recipes", sections: [
    { h: "Recipes page header", note: "PLACEHOLDER: these recipes were written for the layout. The kitchen must check every ingredient and allergen before relying on them.", fields: [
      txt("Title", { fi: "recipes.page.h1.fi", en: "recipes.page.h1.en" }),
      area("Intro text", { fi: "recipes.page.intro.fi", en: "recipes.page.intro.en" }),
      area("Allergy note", { fi: "recipes.page.note.fi", en: "recipes.page.note.en" }),
    ] },
    { h: "Recipe groups", note: "Each group has cooking steps, a video and its dishes. A dish shows the photo of the menu dish with the same Vietnamese name.", fields: [
      { t: "list", path: "recipes.sections", add: "Add group", title: (c) => `${getP(`recipes.sections.${c.i}.group.en`) || "New group"} · ${getP(`recipes.sections.${c.i}.dishes`).length} dishes`,
        blank: () => ({ group: { fi: "", en: "" }, steps: { fi: [], en: [] }, video: { yt: "", title: "" }, dishes: [] }), fields: [
        txt("Group name", { fi: "recipes.sections.{i}.group.fi", en: "recipes.sections.{i}.group.en" }),
        { t: "list", label: "Cook it at home (steps)", path: "recipes.sections.{i}.steps.{lang}", add: "Add step", idx: "k", compact: true,
          title: (c) => `${c.k + 1}. ${plain(getP(`recipes.sections.${c.i}.steps.en.${c.k}`)) || "New step"}`, blank: () => "", fields: [
          area("Step", "recipes.sections.{i}.steps.{lang}.{k}"),
        ] },
        { t: "row", fields: [
          txt("YouTube video id", "recipes.sections.{i}.video.yt", { hint: "The 11 characters after v= in the YouTube link. Empty shows “Video coming soon”." }),
          txt("Video title (for screen readers)", "recipes.sections.{i}.video.title"),
        ] },
        { t: "list", label: "Dishes", path: "recipes.sections.{i}.dishes", add: "Add new dish", idx: "j",
          fromMenu: (it) => ({ name: { fi: it.fi, en: it.en }, vi: it.vi || it.en, ing: { fi: "", en: "" }, al: [], eat: { fi: [], en: [] } }),
          title: (c) => getP(`recipes.sections.${c.i}.dishes.${c.j}.vi`) || getP(`recipes.sections.${c.i}.dishes.${c.j}.name.en`) || "New dish",
          blank: () => ({ name: { fi: "", en: "" }, vi: "", ing: { fi: "", en: "" }, al: [], eat: { fi: [], en: [] } }), fields: [
          txt("Vietnamese name", "recipes.sections.{i}.dishes.{j}.vi"),
          txt("Name", { fi: "recipes.sections.{i}.dishes.{j}.name.fi", en: "recipes.sections.{i}.dishes.{j}.name.en" }),
          area("Ingredients", { fi: "recipes.sections.{i}.dishes.{j}.ing.fi", en: "recipes.sections.{i}.dishes.{j}.ing.en" }),
          { t: "list", label: "Allergens", path: "recipes.sections.{i}.dishes.{j}.al", add: "Add allergen", idx: "k", compact: true,
            title: (c) => getP(`recipes.sections.${c.i}.dishes.${c.j}.al.${c.k}.en`) || "New allergen", blank: () => ({ fi: "", en: "" }), fields: [
            txt("Allergen", { fi: "recipes.sections.{i}.dishes.{j}.al.{k}.fi", en: "recipes.sections.{i}.dishes.{j}.al.{k}.en" }),
          ] },
          { t: "list", label: "Best practice (tips)", path: "recipes.sections.{i}.dishes.{j}.eat.{lang}", add: "Add tip", idx: "k", compact: true,
            title: (c) => plain(getP(`recipes.sections.${c.i}.dishes.${c.j}.eat.en.${c.k}`)) || "New tip", blank: () => "", fields: [
            txt("Tip", "recipes.sections.{i}.dishes.{j}.eat.{lang}.{k}"),
          ] },
        ] },
      ] },
    ] },
  ] },

  { id: "offers", label: "Offers", sections: [
    { h: "Offers page header", fields: [txt("Title", "offers.{lang}.h1"), area("Note", "offers.{lang}.tagline")] },
    { h: "This week's offer", fields: [
      txt("When", "offers.{lang}.opening.when"), txt("Title", "offers.{lang}.opening.h"), txt("Headline price", "offers.{lang}.opening.price"),
      { t: "list", label: "Price lines", path: "offers.{lang}.opening.items", add: "Add line", compact: true, blank: () => ["", "", ""],
        title: (c) => plain(getP(`offers.en.opening.items.${c.i}.0`)) || "New line", fields: [
        txt("Dishes", "offers.{lang}.opening.items.{i}.0"), txt("Old price", "offers.{lang}.opening.items.{i}.1"), txt("New price", "offers.{lang}.opening.items.{i}.2"),
      ] },
    ] },
    { h: "Next week's offer", fields: [
      txt("When", "offers.{lang}.week2.when"), txt("Title", "offers.{lang}.week2.h"),
      { t: "list", label: "Price lines", path: "offers.{lang}.week2.items", add: "Add line", compact: true, blank: () => ["", "", ""],
        title: (c) => plain(getP(`offers.en.week2.items.${c.i}.0`)) || "New line", fields: [
        txt("Dishes", "offers.{lang}.week2.items.{i}.0"), txt("Old price", "offers.{lang}.week2.items.{i}.1"), txt("New price", "offers.{lang}.week2.items.{i}.2"),
      ] },
    ] },
    { h: "Every week", fields: [
      { t: "list", path: "offers.{lang}.weekly", add: "Add offer", blank: () => ({ when: "", h: "", p: "" }),
        title: (c) => plain(getP(`offers.en.weekly.${c.i}.h`)) || "New offer", fields: [
        txt("When", "offers.{lang}.weekly.{i}.when"), txt("Title", "offers.{lang}.weekly.{i}.h"), area("Text", "offers.{lang}.weekly.{i}.p"),
      ] },
    ] },
  ] },

  { id: "gift", label: "Gift card", sections: [
    { h: "Amounts", fields: [
      { t: "nums", label: "Amounts (€)", path: "gift.amounts", hint: "Separated by commas, e.g. 20, 50, 100" },
      { t: "row", fields: [
        { t: "num", label: "Preselected (€)", path: "gift.start" },
        { t: "num", label: "Custom amount: minimum (€)", path: "gift.min" },
        { t: "num", label: "Custom amount: maximum (€)", path: "gift.max" },
      ] },
    ] },
    { h: "Text", fields: [area("Description", "gift.{lang}.p"), txt("Valid for", "gift.{lang}.validV"), txt("How to buy", "gift.{lang}.buy")] },
  ] },

  { id: "versions", label: "Versions", versions: true },
];

/* ---------- fields ---------- */
let uid = 0;
const label = (text, id) => (text ? h("label", { class: "a-label", for: id }, text) : null);
const hint = (text) => (text ? h("p", { class: "a-hint" }, text) : null);

function input(f, path) {
  const id = `f${++uid}`;
  const v = getP(path) ?? "";
  if (f.t === "area") {
    const el = h("textarea", { class: "a-input a-textarea", id, rows: 3, oninput: (e) => setP(path, e.target.value) });
    el.value = v;
    return [el, id];
  }
  const type = f.t === "num" ? "number" : f.t === "date" ? "date" : "text";
  const el = h("input", { class: "a-input", id, type, oninput: (e) => setP(path, f.t === "num" ? Number(e.target.value) || 0 : e.target.value) });
  el.value = v;
  return [el, id];
}

function textField(f, ctx) {
  if (!isBi(f.path)) {
    const [el, id] = input(f, fill(f.path, ctx));
    return h("div", { class: "a-field" }, label(f.label, id), el, hint(f.hint));
  }
  // bilingual: one input in the language picked in the card's FI | EN switch;
  // when it's empty, the other language shows as placeholder with "Not translated yet"
  const lang = ctx.lang || "fi";
  const path = fill(f.path, ctx, lang);
  const [el, id] = input(f, path);
  const otherText = () => String(getP(fill(f.path, ctx, other(lang))) ?? "");
  const missing = h("p", { class: "a-hint a-hint--missing" }, "Not translated yet");
  const sync = () => { missing.hidden = !!el.value.trim() || !otherText().trim(); };
  el.placeholder = otherText();
  el.addEventListener("input", sync);
  sync();
  return h("div", { class: "a-field" },
    h("label", { class: "a-label", for: id }, f.label, h("span", { class: "a-label__lang" }, lang.toUpperCase())),
    el, missing, hint(f.hint));
}

function boolField(f, ctx) {
  const path = fill(f.path, ctx);
  const id = `f${++uid}`;
  const box = h("input", { type: "checkbox", id, onchange: (e) => setP(path, e.target.checked) });
  box.checked = !!getP(path);
  return h("div", { class: "a-field a-field--check" }, h("label", { class: "a-check", for: id }, box, f.label), hint(f.hint));
}

function tagField(f, ctx) {
  const path = fill(f.path, ctx);
  const id = `f${++uid}`;
  const box = h("input", { type: "checkbox", id, onchange: (e) => {
    const tags = getP(path).filter((t) => t !== f.value);
    if (e.target.checked) tags.push(f.value);
    setP(path, tags);
  } });
  box.checked = getP(path).includes(f.value);
  return h("div", { class: "a-field a-field--check" }, h("label", { class: "a-check", for: id }, box, f.label));
}

function numsField(f, ctx) {
  const path = fill(f.path, ctx);
  const id = `f${++uid}`;
  const el = h("input", { class: "a-input", id, inputmode: "numeric", oninput: (e) => {
    setP(path, e.target.value.split(/[,\s]+/).map((x) => parseInt(x, 10)).filter((n) => n > 0));
  } });
  el.value = getP(path).join(", ");
  return h("div", { class: "a-field" }, label(f.label, id), el, hint(f.hint));
}

const photoSrc = (v) => (v.startsWith("/") ? v : `/img/menu/${v}-800.jpg`);
function photoField(f, ctx) {
  const path = fill(f.path, ctx);
  const wrap = h("div", { class: "a-field" });
  const draw = () => {
    const v = getP(path) || "";
    put(wrap, 
      h("p", { class: "a-label" }, f.label),
      h("div", { class: "a-photo" },
        v ? h("img", { class: "a-photo__img", src: photoSrc(v), alt: "" }) : h("span", { class: "a-photo__img a-photo__img--none" }, "No photo"),
        h("div", { class: "a-photo__btns" },
          h("button", { type: "button", class: "a-btn a-btn--outline a-btn--sm", onclick: () => pickPhoto((nv) => { setP(path, nv); draw(); }) }, v ? "Change photo" : "Choose photo"),
          v ? h("button", { type: "button", class: "a-btn a-btn--sm", onclick: () => { setP(path, ""); draw(); } }, "Remove photo") : null,
        ),
      ),
      hint(f.hint),
    );
  };
  draw();
  return wrap;
}

const WEEK = [[1, "Monday"], [2, "Tuesday"], [3, "Wednesday"], [4, "Thursday"], [5, "Friday"], [6, "Saturday"], [0, "Sunday"]];
function hoursField(f) {
  const hours = getP(f.path);
  const opts = (sel) => Array.from({ length: 25 }, (_, n) => h("option", { value: n, selected: n === sel }, `${String(n).padStart(2, "0")}:00`));
  const rows = WEEK.map(([d, name]) => {
    const v = hours[d];
    const id = `f${++uid}`;
    const open = h("input", { type: "checkbox", id });
    open.checked = !!v;
    const from = h("select", { class: "a-input a-select", "aria-label": `${name}: opens` }, opts(v ? v[0] : 11));
    const to = h("select", { class: "a-input a-select", "aria-label": `${name}: closes` }, opts(v ? v[1] : 20));
    const sync = () => {
      from.disabled = to.disabled = !open.checked;
      const next = [...getP(f.path)];
      next[d] = open.checked ? [Number(from.value), Number(to.value)] : null;
      setP(f.path, next);
    };
    open.addEventListener("change", sync); from.addEventListener("change", sync); to.addEventListener("change", sync);
    from.disabled = to.disabled = !v;
    return h("tr", {}, h("th", { scope: "row" }, name), h("td", {}, h("label", { class: "a-check", for: id }, open, "Open")), h("td", {}, from), h("td", {}, "–"), h("td", {}, to));
  });
  return h("div", { class: "a-field" }, h("table", { class: "a-hours" }, h("tbody", {}, rows)), hint("Closing time must be after opening time."));
}

/* ---------- lists ---------- */
function listField(f, ctx) {
  const idx = f.idx || "i";
  const arrays = () => (isBi(f.path) ? LANGS.map(([l]) => fill(f.path, ctx, l)) : [fill(f.path, ctx)]).concat(f.also ? f.also.map((p) => fill(p, ctx)) : []);
  const first = () => getP(arrays()[0]);
  // after adding, moving or removing: redraw, and update the titles of the items around this list (e.g. "Monday: …")
  const op = (fn) => {
    for (const p of arrays()) { const a = [...getP(p)]; fn(a, p); setP(p, a); }
    draw();
    for (let el = wrap.closest("details"); el; el = el.parentElement?.closest("details")) el._refresh?.();
  };
  const wrap = h("div", { class: `a-list${f.compact ? " a-list--compact" : ""}` });
  const draw = () => {
    const n = first().length;
    const items = [];
    for (let k = 0; k < n; k++) {
      const c = { ...ctx, [idx]: k };
      const key = `${arrays()[0]}.${k}`;
      const titleOf = () => (f.title ? f.title(c) : `Item ${k + 1}`);
      const sum = h("span", { class: "a-item__title" }, titleOf());
      const actions = f.fixed ? null : h("span", { class: "a-item__actions" },
        h("button", { type: "button", class: "a-icon-btn", "aria-label": "Move up", disabled: k === 0, onclick: (e) => { e.preventDefault(); op((a) => a.splice(k - 1, 0, a.splice(k, 1)[0])); } }, "↑"),
        h("button", { type: "button", class: "a-icon-btn", "aria-label": "Move down", disabled: k === n - 1, onclick: (e) => { e.preventDefault(); op((a) => a.splice(k + 1, 0, a.splice(k, 1)[0])); } }, "↓"),
        h("button", { type: "button", class: "a-icon-btn a-icon-btn--danger", "aria-label": "Delete", onclick: (e) => { e.preventDefault(); if (confirm(`Delete "${titleOf()}"?`)) op((a) => a.splice(k, 1)); } }, "×"),
      );
      const det = h("details", { class: "a-item", open: openItems.has(key), ontoggle: (e) => { e.target.open ? openItems.add(key) : openItems.delete(key); } },
        h("summary", {}, h("span", { class: "a-item__chev", "aria-hidden": "true" }), sum, actions),
        h("div", { class: "a-item__body" }, f.fields.map((ff) => field(ff, c))),
      );
      det._refresh = () => { sum.textContent = titleOf(); };
      items.push(det);
    }
    put(wrap, 
      f.label ? h("p", { class: "a-label" }, f.label) : null,
      n ? h("div", { class: "a-items" }, items) : h("p", { class: "a-empty" }, "No items yet."),
      f.fixed ? null : h("div", { class: "a-add-row" },
        f.fromMenu ? h("button", { type: "button", class: "a-btn a-btn--tint a-add", onclick: () => pickDish((it) => {
          op((a) => a.push(f.fromMenu(it)));
          openItems.add(`${arrays()[0]}.${first().length - 1}`);
          draw();
        }) }, "+ Choose from menu") : null,
        h("button", { type: "button", class: f.fromMenu ? "a-btn a-add" : "a-btn a-btn--tint a-add", onclick: () => {
          op((a, p) => a.push(f.blank ? f.blank(p) : ""));
          openItems.add(`${arrays()[0]}.${first().length - 1}`);
          draw();
        } }, `+ ${f.add || "Add"}`),
      ),
    );
  };
  draw();
  return wrap;
}

function field(f, ctx) {
  if (f.t === "text" || f.t === "area" || f.t === "num" || f.t === "date") return textField(f, ctx);
  if (f.t === "bool") return boolField(f, ctx);
  if (f.t === "tag") return tagField(f, ctx);
  if (f.t === "nums") return numsField(f, ctx);
  if (f.t === "photo") return photoField(f, ctx);
  if (f.t === "hours") return hoursField(f, ctx);
  if (f.t === "list") return listField(f, ctx);
  if (f.t === "note") return h("p", { class: "a-note" }, f.text);
  if (f.t === "row") return h("div", { class: "a-row" }, f.fields.map((ff) => field(ff, ctx)));
  return null;
}

// item titles follow what is typed
document.addEventListener("input", (e) => { for (let el = e.target.closest("details"); el; el = el.parentElement?.closest("details")) el._refresh?.(); });
document.addEventListener("change", (e) => { for (let el = e.target.closest("details"); el; el = el.parentElement?.closest("details")) el._refresh?.(); });

/* ---------- photo picker ---------- */
let library = [];
const picker = $("[data-picker]");
let onPick = null;
function pickPhoto(cb) {
  onPick = cb;
  const uploaded = new Set();
  JSON.stringify(content).replace(/"(\/media\/[0-9a-f]{20}\.(?:jpg|png|webp))"/g, (_, u) => uploaded.add(u));
  const all = [...uploaded, ...library];
  $("[data-picker-grid]").replaceChildren(...all.map((v) => h("button", { type: "button", class: "a-grid__item", title: v, onclick: () => choose(v) },
    h("img", { src: photoSrc(v), alt: "", loading: "lazy" }), h("span", {}, v.startsWith("/") ? "Uploaded photo" : v))));
  picker.showModal();
}
function choose(v) { picker.close(); onPick?.(v); }
$("[data-picker-close]").addEventListener("click", () => picker.close());
$("[data-picker-none]").addEventListener("click", () => choose(""));
$("[data-upload]").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  const status = $("[data-upload-status]");
  status.textContent = "Uploading photo…";
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const canvas = h("canvas", { width: Math.round(bmp.width * scale), height: Math.round(bmp.height * scale) });
    canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    const res = await fetch("/api/media", { method: "POST", headers: { "content-type": "image/jpeg" }, body: blob });
    const out = await res.json();
    if (!res.ok) throw new Error(out.error);
    status.textContent = "Photos are scaled down to at most 1600px before uploading.";
    choose(out.url);
  } catch (err) {
    status.textContent = `Could not upload the photo: ${err.message || "error"}`;
  }
});

/* ---------- dish picker (a dish from the menu, as it is in the editor now) ---------- */
const dishDialog = $("[data-dishes]");
let onDish = null;
function pickDish(cb) {
  onDish = cb;
  const q = $("[data-dish-q]");
  q.value = "";
  drawDishes("");
  dishDialog.showModal();
  q.focus();
}
function drawDishes(query) {
  const words = query.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").split(/\s+/).filter(Boolean);
  const plainText = (it) => `${it.vi} ${it.en} ${it.fi}`.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const groups = content.menu.sections.map((sec) => {
    const items = sec.items.filter((it) => words.every((w) => plainText(it).includes(w)));
    if (!items.length) return null;
    return h("section", { class: "a-dishes__sec" }, h("h3", {}, sec.en || sec.fi),
      h("div", { class: "a-dishes__list" }, items.map((it) => h("button", { type: "button", class: "a-dish", onclick: () => { dishDialog.close(); onDish?.(it); } },
        it.photo ? h("img", { src: photoSrc(it.photo), alt: "", loading: "lazy" }) : h("span", { class: "a-dish__none", "aria-hidden": "true" }, "No photo"),
        h("span", { class: "a-dish__txt" }, h("b", {}, it.vi || it.en), h("span", {}, [it.en, it.fi].filter(Boolean).join(" · "))),
        h("span", { class: "a-dish__price" }, `${String(it.price).replace(".", ",")} €`),
      ))));
  });
  put($("[data-dish-list]"), groups.some(Boolean) ? groups : h("p", { class: "a-empty" }, "No dishes match."));
}
$("[data-dish-q]").addEventListener("input", (e) => drawDishes(e.target.value));
$("[data-dishes-close]").addEventListener("click", () => dishDialog.close());

/* ---------- versions ---------- */
const when = (iso) => new Date(iso).toLocaleString("en-GB", { dateStyle: "short", timeStyle: "short" });
async function versionsPanel(panel) {
  panel.replaceChildren(h("p", { class: "a-hint" }, "Loading…"));
  const res = await fetch("/api/versions");
  const data = await res.json();
  const row = (label, id) => h("li", { class: "a-version" }, h("span", {}, label),
    h("button", { type: "button", class: "a-btn a-btn--outline a-btn--sm", onclick: () => loadVersion(id, label) }, "Open this version"));
  panel.replaceChildren(h("section", { class: "a-section" },
    h("div", { class: "a-section__head" }, h("h3", {}, "Earlier publishes")),
    h("div", { class: "a-section__body" },
      h("p", { class: "a-note" }, "Open an earlier version in the editor. It only goes live when you press Publish."),
      h("ul", { class: "a-versions" },
        data.updated ? h("li", { class: "a-version" }, h("span", {}, `Live now: published ${when(data.updated)}`)) : h("li", { class: "a-version" }, h("span", {}, "Live now: the original content")),
        data.items.map((v) => row(`Published ${when(v.date)}`, v.id)),
        row("Original content (from when the site was built)", "original"),
      ),
    ),
  ));
}
async function loadVersion(id, label) {
  if (dirty() && !confirm("Discard your unpublished changes and open this version?")) return;
  const res = await fetch(`/api/version?id=${encodeURIComponent(id)}`);
  const data = await res.json();
  if (!res.ok) return status(data.error, true);
  content = readable(data.content);
  changed();
  status(`Opened: ${label}. Press Publish to put this version live.`);
  go("info");
}

// "&nbsp;" in the content is shown as the no-break space character itself (same result on the site)
const readable = (c) => JSON.parse(JSON.stringify(c).replace(/&nbsp;/g, " "));

/* ---------- page ---------- */
const dirty = () => content && JSON.stringify(content) !== savedText;
const status = (text, error = false) => { const el = $("[data-status]"); el.textContent = text; el.classList.toggle("a-error", error); };
function changed() {
  const d = dirty();
  document.querySelectorAll("[data-publish]").forEach((b) => (b.disabled = !d || publishing));
  $("[data-savebar]").hidden = !d;
}

// every bilingual [fi path, en path] in a list of fields (lists expanded), for the untranslated dots
function biPaths(fields, ctx, out = []) {
  for (const f of fields) {
    if (f.t === "row") biPaths(f.fields, ctx, out);
    else if (f.t === "list") {
      const idx = f.idx || "i";
      const n = (getP(fill(f.path, ctx, "fi")) || []).length;
      for (let k = 0; k < n; k++) biPaths(f.fields, { ...ctx, [idx]: k }, out);
    } else if ((f.t === "text" || f.t === "area") && isBi(f.path)) out.push([fill(f.path, ctx, "fi"), fill(f.path, ctx, "en")]);
  }
  return out;
}
const blank = (v) => !String(v ?? "").trim();
let lastLang = localStorage.getItem("sd-admin-lang") === "en" ? "en" : "fi";

function sectionCard(s) {
  const bi = biPaths(s.fields, {}).length > 0;
  let lang = lastLang;
  const body = h("div", { class: "a-section__body" });
  const btns = LANGS.map(([l, tag]) => h("button", { type: "button", class: "a-langsw__btn", "data-lang": l, onclick: () => setLang(l) }, tag, h("span", { class: "a-langsw__dot", title: "Not translated yet", "aria-hidden": "true" })));
  const sw = bi ? h("div", { class: "a-langsw", role: "group", "aria-label": "Language of the texts in this card" }, btns) : null;
  const dots = () => {
    if (!bi) return;
    const pairs = biPaths(s.fields, {});
    for (const b of btns) {
      const l = b.dataset.lang, i = l === "fi" ? 0 : 1;
      const miss = pairs.some((p) => blank(getP(p[i])) && !blank(getP(p[1 - i])));
      b.classList.toggle("is-missing", miss);
      b.setAttribute("aria-label", `${l === "fi" ? "Finnish" : "English"}${miss ? " (not translated yet)" : ""}`);
    }
  };
  const draw = () => {
    for (const b of btns) b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
    put(body, s.note ? h("p", { class: "a-note" }, s.note) : null, s.fields.map((f) => field(f, { lang })));
    dots();
  };
  function setLang(l) {
    if (l === lang) return;
    lang = lastLang = l;
    localStorage.setItem("sd-admin-lang", l);
    draw();
  }
  const card = h("section", { class: "a-section" }, h("div", { class: "a-section__head" }, h("h3", {}, s.h), sw), body);
  card.addEventListener("input", dots);
  card.addEventListener("click", (e) => { if (e.target.closest(".a-add, .a-icon-btn--danger")) setTimeout(dots); });
  draw();
  return card;
}

function render() {
  const t = TABS.find((x) => x.id === tab) || TABS[0];
  tab = t.id;
  $("[data-tabs]").replaceChildren(...TABS.map((x) => h("a", { href: `#${x.id}`, role: "tab", "aria-selected": String(x.id === tab) }, x.label)));
  const tabs = $("[data-tabs]"), sel = $('[aria-selected="true"]', tabs);
  tabs.scrollLeft = sel.offsetLeft - tabs.offsetLeft - (tabs.clientWidth - sel.offsetWidth) / 2;   // the open tab stays in view on phones
  $("[data-title]").textContent = t.label;
  const panel = $("[data-panel]");
  if (t.versions) return versionsPanel(panel);
  panel.replaceChildren(...t.sections.map(sectionCard));
}
function go(id) { tab = id; history.replaceState(null, "", `#${id}`); render(); }
window.addEventListener("hashchange", () => { tab = location.hash.slice(1); render(); });

let publishing = false;
async function publish() {
  if (!dirty() || publishing) return;
  if (!confirm("Publish your changes? The website updates within about a minute.")) return;
  publishing = true;
  changed();
  status("Publishing…");
  $("[data-savebar-text]").textContent = "Publishing…";
  try {
    const res = await fetch("/api/publish", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ content }) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Could not publish.");
    content = readable(data.content);
    savedText = JSON.stringify(content);
    status(`Published ${when(data.updated)}. The website shows the new content within about a minute.`);
    render();
  } catch (err) {
    status(err.message, true);
  } finally {
    publishing = false;
    $("[data-savebar-text]").replaceChildren(h("span", { class: "a-savedot", "aria-hidden": "true" }), "You have unpublished changes");
    changed();
  }
}
document.querySelectorAll("[data-publish]").forEach((b) => b.addEventListener("click", publish));
$("[data-cancel]").addEventListener("click", () => {
  if (!confirm("Discard all unpublished changes?")) return;
  content = JSON.parse(savedText);
  changed();
  render();
  status("Changes discarded.");
});
document.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); publish(); } });
window.addEventListener("beforeunload", (e) => { if (dirty()) { e.preventDefault(); e.returnValue = ""; } });

(async () => {
  try {
    const [res, lib] = await Promise.all([fetch("/api/content"), fetch("/admin/photos.json")]);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    library = await lib.json().catch(() => []);
    content = readable(data.content);
    savedText = JSON.stringify(content);
    $("[data-savebar-text]").replaceChildren(h("span", { class: "a-savedot", "aria-hidden": "true" }), "You have unpublished changes");
    status(data.updated ? `Last published: ${when(data.updated)}.` : "Showing the original content. Edit, then press Publish to put it live.");
    render();
    changed();
  } catch (err) {
    status(`Could not load the content: ${err.message || "network error"}`, true);
  }
})();
