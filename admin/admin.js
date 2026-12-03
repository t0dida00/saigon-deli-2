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
const fill = (tpl, ctx, lang) => tpl.replace(/\{(\w+)\}/g, (_, k) => (k === "lang" ? lang : ctx[k]));
const isBi = (path) => path.includes("{lang}");

/* ---------- schema ---------- */
const DAYS = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6"];
const txt = (label, path, o = {}) => ({ t: "text", label, path, ...o });
const area = (label, path, o = {}) => ({ t: "area", label, path, ...o });
const photo = (label, path, o = {}) => ({ t: "photo", label, path, ...o });
const plain = (v) => String(v || "").replace(/&nbsp;/g, " ");

const TABS = [
  { id: "info", label: "Thông tin quán", sections: [
    { h: "Liên hệ", fields: [
      txt("Tên quán", "site.name"),
      txt("Địa chỉ", "site.address"),
      txt("Địa chỉ cho Google Maps", "site.mapsQuery", { hint: "Dùng cho bản đồ và nút Map, ví dụ: Hallituskatu 31, Oulu" }),
      txt("Điện thoại", "site.phone", { hint: "Ví dụ: +358 40 123 4567" }),
      txt("Email", "site.email", { hint: "Nhận yêu cầu đặt bàn" }),
    ] },
    { h: "Giờ mở cửa", fields: [
      { t: "hours", path: "site.hours" },
      txt("Dòng giờ mở cửa ở chân trang", "ui.{lang}.footerOpen", { hint: "Nhớ sửa dòng này khi đổi giờ ở trên." }),
    ] },
    { h: "Mạng xã hội", fields: [
      txt("Instagram", "site.social.instagram", { hint: "Link đầy đủ https://… hoặc # nếu chưa có" }),
      txt("Facebook", "site.social.facebook"),
      txt("TikTok", "site.social.tiktok"),
    ] },
  ] },

  { id: "banner", label: "Banner ưu đãi", sections: [
    { h: "Banner đầu trang", fields: [
      { t: "bool", label: "Hiện banner trên website", path: "promo.enabled" },
      txt("Nội dung", "promo.{lang}.text"),
      txt("Chữ của link (dẫn tới trang Ưu đãi)", "promo.{lang}.link"),
      { t: "date", label: "Hiện đến hết ngày", path: "promo.until", hint: "Để trống nếu không có ngày kết thúc. Sau ngày này banner tự ẩn." },
      { t: "note", text: "Khách đã bấm × sẽ không thấy banner nữa, cho tới khi bạn đổi nội dung." },
    ] },
  ] },

  { id: "home", label: "Trang chủ", sections: [
    { h: "Đầu trang", fields: [
      txt("Dòng nhỏ trên tiêu đề", "home.{lang}.overline"),
      txt("Tiêu đề, dòng 1", "home.{lang}.h1Lines.0"),
      txt("Tiêu đề, dòng 2", "home.{lang}.h1Lines.1"),
      area("Câu giới thiệu", "home.{lang}.sub"),
      { t: "row", fields: [photo("Ảnh trái", "home.heroPhotos.0"), photo("Ảnh giữa", "home.heroPhotos.1"), photo("Ảnh phải", "home.heroPhotos.2")] },
    ] },
    { h: "Ba khối giới thiệu", fields: [
      { t: "list", path: "home.{lang}.intro", fixed: true, title: (c) => plain(getP(`home.en.intro.${c.i}.h`)) || `Khối ${c.i + 1}`, fields: [
        txt("Tiêu đề", "home.{lang}.intro.{i}.h"),
        area("Đoạn 1", "home.{lang}.intro.{i}.p.0"),
        area("Đoạn 2", "home.{lang}.intro.{i}.p.1"),
        photo("Ảnh", "home.introPhotos.{i}"),
        txt("Mô tả ảnh (khi không có ảnh)", "home.{lang}.intro.{i}.ph"),
      ] },
    ] },
    { h: "Món nổi bật", note: "Trang chủ hiện 6 món đầu tiên. Dùng ↑ ↓ để đổi thứ tự.", fields: [
      { t: "list", path: "tour", add: "Thêm món", title: (c) => plain(getP(`tour.${c.i}.en`)) || "Món mới",
        blank: () => ({ en: "", enLine: "", fi: "", fiLine: "", photo: "", colors: ["#e9b24f", "#8a3b22"] }), fields: [
        { t: "row", fields: [txt("Tên (FI)", "tour.{i}.fi"), txt("Tên (EN)", "tour.{i}.en")] },
        { t: "row", fields: [txt("Mô tả (FI)", "tour.{i}.fiLine"), txt("Mô tả (EN)", "tour.{i}.enLine")] },
        photo("Ảnh", "tour.{i}.photo"),
      ] },
    ] },
    { h: "Câu trích dẫn", fields: [area("Câu", "home.{lang}.quote.q"), txt("Người nói", "home.{lang}.quote.by")] },
    { h: "Phần liên hệ cuối trang", fields: [txt("Tiêu đề", "home.{lang}.visitH"), area("Đoạn văn", "home.{lang}.visitP")] },
    { h: "Google (SEO)", fields: [txt("Tiêu đề trang", "home.{lang}.title"), area("Mô tả", "home.{lang}.desc")] },
  ] },

  { id: "combo", label: "Combo tuần", sections: [
    { h: "Combo", fields: [
      txt("Dòng nhỏ", "home.{lang}.storyOver"),
      txt("Tiêu đề", "home.{lang}.storyH"),
      area("Đoạn giới thiệu", "home.{lang}.story.0"),
      { t: "list", label: "Thông tin đặt hàng (gạch đầu dòng)", path: "home.{lang}.story.1", add: "Thêm dòng", compact: true,
        title: (c) => plain(getP(`home.en.story.1.${c.i}.0`)) || "Dòng mới", blank: () => ["", ""], fields: [
        txt("Nhãn", "home.{lang}.story.1.{i}.0"), txt("Nội dung", "home.{lang}.story.1.{i}.1"),
      ] },
    ] },
    { h: "Thực đơn tuần", fields: [
      txt("Tiêu đề", "home.{lang}.signatureH"),
      txt("Ghi chú", "home.{lang}.signatureNote"),
      { t: "list", path: "weekly", fixed: true, title: (c) => `${DAYS[c.i]}: ${getP(`weekly.${c.i}`).map((d) => d.vi).filter(Boolean).join(" / ") || "chưa có món"}`, fields: [
        { t: "list", path: "weekly.{i}", add: "Thêm lựa chọn", title: (c) => getP(`weekly.${c.i}.${c.j}.vi`) || "Món mới", idx: "j",
          blank: () => ({ vi: "", fi: "", en: "", photo: "" }), fields: [
          txt("Tên món (tiếng Việt)", "weekly.{i}.{j}.vi"),
          { t: "row", fields: [txt("Mô tả (FI)", "weekly.{i}.{j}.fi"), txt("Mô tả (EN)", "weekly.{i}.{j}.en")] },
          photo("Ảnh", "weekly.{i}.{j}.photo", { hint: "Không có ảnh thì hiện biểu tượng bát phở." }),
        ] },
      ] },
    ] },
  ] },

  { id: "menu", label: "Menu", sections: [
    { h: "Đầu trang Menu", fields: [txt("Tiêu đề", "menu.{lang}.h1"), area("Câu giới thiệu", "menu.{lang}.tagline"), area("Ghi chú cuối menu", "menu.{lang}.note")] },
    { h: "Các nhóm món", note: "Mỗi nhóm là một mục trên thanh danh mục. Bấm vào một nhóm để sửa các món trong đó.", fields: [
      { t: "list", path: "menu.sections", add: "Thêm nhóm", title: (c) => `${getP(`menu.sections.${c.i}.en`) || "Nhóm mới"} · ${getP(`menu.sections.${c.i}.items`).length} món`,
        blank: () => ({ id: "", fi: "", en: "", lead: { fi: "", en: "" }, items: [] }), fields: [
        { t: "row", fields: [txt("Tên nhóm (FI)", "menu.sections.{i}.fi"), txt("Tên nhóm (EN)", "menu.sections.{i}.en")] },
        { t: "row", fields: [txt("Dòng dưới tên nhóm (FI)", "menu.sections.{i}.lead.fi"), txt("Dòng dưới tên nhóm (EN)", "menu.sections.{i}.lead.en")] },
        { t: "list", label: "Món", path: "menu.sections.{i}.items", add: "Thêm món", idx: "j",
          title: (c) => { const it = getP(`menu.sections.${c.i}.items.${c.j}`); return `${it.vi || it.en || "Món mới"}${it.price ? ` · ${it.price.replace(".", ",")} €` : ""}${it.best ? " · ★ Best seller" : ""}`; },
          blank: () => ({ en: "", fi: "", vi: "", descEn: "", descFi: "", price: "13.90", sizeEn: "", sizeFi: "", tags: [], photo: "", best: false }), fields: [
          txt("Tên tiếng Việt", "menu.sections.{i}.items.{j}.vi"),
          { t: "row", fields: [txt("Tên (FI)", "menu.sections.{i}.items.{j}.fi"), txt("Tên (EN)", "menu.sections.{i}.items.{j}.en")] },
          { t: "row", fields: [area("Mô tả (FI)", "menu.sections.{i}.items.{j}.descFi"), area("Mô tả (EN)", "menu.sections.{i}.items.{j}.descEn")] },
          { t: "row", fields: [
            txt("Giá (€)", "menu.sections.{i}.items.{j}.price", { hint: "Dấu chấm: 13.90" }),
            txt("Số lượng (FI)", "menu.sections.{i}.items.{j}.sizeFi", { hint: "Ví dụ: 3 kpl" }),
            txt("Số lượng (EN)", "menu.sections.{i}.items.{j}.sizeEn", { hint: "Ví dụ: 3 pcs" }),
          ] },
          { t: "row", fields: [
            { t: "bool", label: "Best seller", path: "menu.sections.{i}.items.{j}.best" },
            { t: "tag", label: "Chay (VE)", path: "menu.sections.{i}.items.{j}.tags", value: "VE" },
            { t: "tag", label: "Món đặc biệt của quán (★)", path: "menu.sections.{i}.items.{j}.tags", value: "★" },
          ] },
          photo("Ảnh", "menu.sections.{i}.items.{j}.photo", { hint: "Món có ảnh sẽ hiện trong Gallery." }),
        ] },
      ] },
    ] },
  ] },

  { id: "offers", label: "Ưu đãi", sections: [
    { h: "Đầu trang Ưu đãi", fields: [txt("Tiêu đề", "offers.{lang}.h1"), area("Ghi chú", "offers.{lang}.tagline")] },
    { h: "Ưu đãi tuần này", fields: [
      txt("Thời gian", "offers.{lang}.opening.when"), txt("Tiêu đề", "offers.{lang}.opening.h"), txt("Giá nổi bật", "offers.{lang}.opening.price"),
      { t: "list", label: "Các dòng giá", path: "offers.{lang}.opening.items", add: "Thêm dòng", compact: true, blank: () => ["", "", ""],
        title: (c) => plain(getP(`offers.en.opening.items.${c.i}.0`)) || "Dòng mới", fields: [
        txt("Món", "offers.{lang}.opening.items.{i}.0"), txt("Giá cũ", "offers.{lang}.opening.items.{i}.1"), txt("Giá mới", "offers.{lang}.opening.items.{i}.2"),
      ] },
    ] },
    { h: "Ưu đãi tuần sau", fields: [
      txt("Thời gian", "offers.{lang}.week2.when"), txt("Tiêu đề", "offers.{lang}.week2.h"),
      { t: "list", label: "Các dòng giá", path: "offers.{lang}.week2.items", add: "Thêm dòng", compact: true, blank: () => ["", "", ""],
        title: (c) => plain(getP(`offers.en.week2.items.${c.i}.0`)) || "Dòng mới", fields: [
        txt("Món", "offers.{lang}.week2.items.{i}.0"), txt("Giá cũ", "offers.{lang}.week2.items.{i}.1"), txt("Giá mới", "offers.{lang}.week2.items.{i}.2"),
      ] },
    ] },
    { h: "Ưu đãi hằng tuần", fields: [
      { t: "list", path: "offers.{lang}.weekly", add: "Thêm ưu đãi", blank: () => ({ when: "", h: "", p: "" }),
        title: (c) => plain(getP(`offers.en.weekly.${c.i}.h`)) || "Ưu đãi mới", fields: [
        txt("Thời gian", "offers.{lang}.weekly.{i}.when"), txt("Tiêu đề", "offers.{lang}.weekly.{i}.h"), area("Nội dung", "offers.{lang}.weekly.{i}.p"),
      ] },
    ] },
  ] },

  { id: "gift", label: "Gift card", sections: [
    { h: "Mệnh giá", fields: [
      { t: "nums", label: "Các mệnh giá (€)", path: "gift.amounts", hint: "Cách nhau bằng dấu phẩy, ví dụ: 20, 50, 100" },
      { t: "row", fields: [
        { t: "num", label: "Chọn sẵn (€)", path: "gift.start" },
        { t: "num", label: "Tự nhập: thấp nhất (€)", path: "gift.min" },
        { t: "num", label: "Tự nhập: cao nhất (€)", path: "gift.max" },
      ] },
    ] },
    { h: "Nội dung", fields: [area("Giới thiệu", "gift.{lang}.p"), txt("Thời hạn", "gift.{lang}.validV"), txt("Cách mua", "gift.{lang}.buy")] },
  ] },

  { id: "versions", label: "Phiên bản cũ", versions: true },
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
  // one input per language, side by side
  const pair = LANGS.map(([lang, tag]) => {
    const [el, id] = input(f, fill(f.path, ctx, lang));
    return h("div", { class: "a-bi__col" }, h("label", { class: "a-lang", for: id }, tag), el);
  });
  return h("div", { class: "a-field" }, h("p", { class: "a-label" }, f.label), h("div", { class: "a-bi" }, pair), hint(f.hint));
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
        v ? h("img", { class: "a-photo__img", src: photoSrc(v), alt: "" }) : h("span", { class: "a-photo__img a-photo__img--none" }, "Chưa có ảnh"),
        h("div", { class: "a-photo__btns" },
          h("button", { type: "button", class: "a-btn a-btn--outline a-btn--sm", onclick: () => pickPhoto((nv) => { setP(path, nv); draw(); }) }, v ? "Đổi ảnh" : "Chọn ảnh"),
          v ? h("button", { type: "button", class: "a-btn a-btn--sm", onclick: () => { setP(path, ""); draw(); } }, "Bỏ ảnh") : null,
        ),
      ),
      hint(f.hint),
    );
  };
  draw();
  return wrap;
}

const WEEK = [[1, "Thứ 2"], [2, "Thứ 3"], [3, "Thứ 4"], [4, "Thứ 5"], [5, "Thứ 6"], [6, "Thứ 7"], [0, "Chủ nhật"]];
function hoursField(f) {
  const hours = getP(f.path);
  const opts = (sel) => Array.from({ length: 25 }, (_, n) => h("option", { value: n, selected: n === sel }, `${String(n).padStart(2, "0")}:00`));
  const rows = WEEK.map(([d, name]) => {
    const v = hours[d];
    const id = `f${++uid}`;
    const open = h("input", { type: "checkbox", id });
    open.checked = !!v;
    const from = h("select", { class: "a-input a-select", "aria-label": `${name}: mở lúc` }, opts(v ? v[0] : 11));
    const to = h("select", { class: "a-input a-select", "aria-label": `${name}: đóng lúc` }, opts(v ? v[1] : 20));
    const sync = () => {
      from.disabled = to.disabled = !open.checked;
      const next = [...getP(f.path)];
      next[d] = open.checked ? [Number(from.value), Number(to.value)] : null;
      setP(f.path, next);
    };
    open.addEventListener("change", sync); from.addEventListener("change", sync); to.addEventListener("change", sync);
    from.disabled = to.disabled = !v;
    return h("tr", {}, h("th", { scope: "row" }, name), h("td", {}, h("label", { class: "a-check", for: id }, open, "Mở cửa")), h("td", {}, from), h("td", {}, "–"), h("td", {}, to));
  });
  return h("div", { class: "a-field" }, h("table", { class: "a-hours" }, h("tbody", {}, rows)), hint("Giờ đóng cửa phải sau giờ mở cửa."));
}

/* ---------- lists ---------- */
function listField(f, ctx) {
  const idx = f.idx || "i";
  const arrays = () => (isBi(f.path) ? LANGS.map(([l]) => fill(f.path, ctx, l)) : [fill(f.path, ctx)]).concat(f.also ? f.also.map((p) => fill(p, ctx)) : []);
  const first = () => getP(arrays()[0]);
  const op = (fn) => { for (const p of arrays()) { const a = [...getP(p)]; fn(a, p); setP(p, a); } draw(); };
  const wrap = h("div", { class: `a-list${f.compact ? " a-list--compact" : ""}` });
  const draw = () => {
    const n = first().length;
    const items = [];
    for (let k = 0; k < n; k++) {
      const c = { ...ctx, [idx]: k };
      const key = `${arrays()[0]}.${k}`;
      const titleOf = () => (f.title ? f.title(c) : `Mục ${k + 1}`);
      const sum = h("span", { class: "a-item__title" }, titleOf());
      const actions = f.fixed ? null : h("span", { class: "a-item__actions" },
        h("button", { type: "button", class: "a-icon-btn", "aria-label": "Lên", disabled: k === 0, onclick: (e) => { e.preventDefault(); op((a) => a.splice(k - 1, 0, a.splice(k, 1)[0])); } }, "↑"),
        h("button", { type: "button", class: "a-icon-btn", "aria-label": "Xuống", disabled: k === n - 1, onclick: (e) => { e.preventDefault(); op((a) => a.splice(k + 1, 0, a.splice(k, 1)[0])); } }, "↓"),
        h("button", { type: "button", class: "a-icon-btn a-icon-btn--danger", "aria-label": "Xoá", onclick: (e) => { e.preventDefault(); if (confirm(`Xoá "${titleOf()}"?`)) op((a) => a.splice(k, 1)); } }, "×"),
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
      n ? h("div", { class: "a-items" }, items) : h("p", { class: "a-empty" }, "Chưa có mục nào."),
      f.fixed ? null : h("button", { type: "button", class: "a-btn a-btn--tint a-add", onclick: () => {
        op((a, p) => a.push(f.blank ? f.blank(p) : ""));
        openItems.add(`${arrays()[0]}.${first().length - 1}`);
        draw();
      } }, `+ ${f.add || "Thêm"}`),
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
    h("img", { src: photoSrc(v), alt: "", loading: "lazy" }), h("span", {}, v.startsWith("/") ? "Ảnh đã tải lên" : v))));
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
  status.textContent = "Đang tải ảnh lên…";
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const canvas = h("canvas", { width: Math.round(bmp.width * scale), height: Math.round(bmp.height * scale) });
    canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    const res = await fetch("/api/media", { method: "POST", headers: { "content-type": "image/jpeg" }, body: blob });
    const out = await res.json();
    if (!res.ok) throw new Error(out.error);
    status.textContent = "Ảnh được thu nhỏ còn tối đa 1600px trước khi tải lên.";
    choose(out.url);
  } catch (err) {
    status.textContent = `Không tải được ảnh: ${err.message || "lỗi"}`;
  }
});

/* ---------- versions ---------- */
const when = (iso) => new Date(iso).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" });
async function versionsPanel(panel) {
  panel.replaceChildren(h("p", { class: "a-hint" }, "Đang tải…"));
  const res = await fetch("/api/versions");
  const data = await res.json();
  const row = (label, id) => h("li", { class: "a-version" }, h("span", {}, label),
    h("button", { type: "button", class: "a-btn a-btn--outline a-btn--sm", onclick: () => loadVersion(id, label) }, "Mở bản này"));
  panel.replaceChildren(h("section", { class: "a-section" },
    h("div", { class: "a-section__head" }, h("h3", {}, "Các lần publish trước")),
    h("div", { class: "a-section__body" },
      h("p", { class: "a-note" }, "Mở một bản cũ để xem lại trong trình sửa. Bản đó chỉ lên website khi bạn bấm Publish."),
      h("ul", { class: "a-versions" },
        data.updated ? h("li", { class: "a-version" }, h("span", {}, `Đang chạy: publish lúc ${when(data.updated)}`)) : h("li", { class: "a-version" }, h("span", {}, "Đang chạy: nội dung gốc")),
        data.items.map((v) => row(`Publish lúc ${when(v.date)}`, v.id)),
        row("Nội dung gốc (lúc làm website)", "original"),
      ),
    ),
  ));
}
async function loadVersion(id, label) {
  if (dirty() && !confirm("Bỏ các thay đổi chưa publish để mở bản này?")) return;
  const res = await fetch(`/api/version?id=${encodeURIComponent(id)}`);
  const data = await res.json();
  if (!res.ok) return status(data.error, true);
  content = readable(data.content);
  changed();
  status(`Đã mở: ${label}. Bấm Publish để đưa bản này lên website.`);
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

function render() {
  const t = TABS.find((x) => x.id === tab) || TABS[0];
  tab = t.id;
  $("[data-tabs]").replaceChildren(...TABS.map((x) => h("a", { href: `#${x.id}`, role: "tab", "aria-selected": String(x.id === tab) }, x.label)));
  const tabs = $("[data-tabs]"), sel = $('[aria-selected="true"]', tabs);
  tabs.scrollLeft = sel.offsetLeft - tabs.offsetLeft - (tabs.clientWidth - sel.offsetWidth) / 2;   // the open tab stays in view on phones
  $("[data-title]").textContent = t.label;
  const panel = $("[data-panel]");
  if (t.versions) return versionsPanel(panel);
  panel.replaceChildren(...t.sections.map((s) => h("section", { class: "a-section" },
    h("div", { class: "a-section__head" }, h("h3", {}, s.h)),
    h("div", { class: "a-section__body" }, s.note ? h("p", { class: "a-note" }, s.note) : null, s.fields.map((f) => field(f, {}))),
  )));
}
function go(id) { tab = id; history.replaceState(null, "", `#${id}`); render(); }
window.addEventListener("hashchange", () => { tab = location.hash.slice(1); render(); });

let publishing = false;
async function publish() {
  if (!dirty() || publishing) return;
  if (!confirm("Publish các thay đổi? Website sẽ cập nhật trong khoảng 1 phút.")) return;
  publishing = true;
  changed();
  status("Đang publish…");
  $("[data-savebar-text]").textContent = "Đang publish…";
  try {
    const res = await fetch("/api/publish", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ content }) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Không publish được.");
    content = readable(data.content);
    savedText = JSON.stringify(content);
    status(`Đã publish lúc ${when(data.updated)}. Website hiển thị nội dung mới trong khoảng 1 phút.`);
    render();
  } catch (err) {
    status(err.message, true);
  } finally {
    publishing = false;
    $("[data-savebar-text]").replaceChildren(h("span", { class: "a-savedot", "aria-hidden": "true" }), "Bạn có thay đổi chưa publish");
    changed();
  }
}
document.querySelectorAll("[data-publish]").forEach((b) => b.addEventListener("click", publish));
$("[data-cancel]").addEventListener("click", () => {
  if (!confirm("Huỷ mọi thay đổi chưa publish?")) return;
  content = JSON.parse(savedText);
  changed();
  render();
  status("Đã huỷ các thay đổi.");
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
    $("[data-savebar-text]").replaceChildren(h("span", { class: "a-savedot", "aria-hidden": "true" }), "Bạn có thay đổi chưa publish");
    status(data.updated ? `Lần publish gần nhất: ${when(data.updated)}.` : "Đang dùng nội dung gốc. Sửa rồi bấm Publish để đưa lên website.");
    render();
    changed();
  } catch (err) {
    status(`Không tải được nội dung: ${err.message || "lỗi mạng"}`, true);
  }
})();
