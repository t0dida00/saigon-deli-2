// Renders every page of the site from the content (src/content.json).
// Pure: no file system, so the same code runs in build.mjs (Node) and in the Cloudflare Worker.
import { coop } from "./coop.mjs";
import { policies } from "./policies.mjs";

export const LANGS = ["fi", "en"];

/* ---------- helpers ---------- */
const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const price = (p, lang) => p.split(" / ").map((x) => (lang === "fi" ? x.replace(".", ",") : x)).join(" / ") + " €";
const pick = (s, lang) => (s.includes(" | ") ? s.split(" | ")[lang === "fi" ? 1 : 0] : s);
const fmtDate = (iso, lang, opts) => new Date(iso + "T12:00:00").toLocaleDateString(lang === "fi" ? "fi-FI" : "en-GB", opts);
const pad = (n) => String(n).padStart(2, "0");
const hhmm = (h) => `${pad(h)}:00`;

// page path (relative to the language root) -> output file
const outFile = (lang, path) => (lang === "fi" ? path : `en/${path}`);
const depthOf = (file) => file.split("/").length - 1;
// link from a file to a path in a language
const link = (fromFile, lang, path) => "../".repeat(depthOf(fromFile)) + outFile(lang, path);
const asset = (fromFile, a) => "../".repeat(depthOf(fromFile)) + a;

// A photo is a file name from public/img/menu (with a -800 version), or an uploaded image URL (/media/…)
const isUrl = (n) => /^(\/|https?:)/.test(n);
const imgSm = (file, n) => (isUrl(n) ? n : asset(file, `img/menu/${n}-800.jpg`));
const imgLg = (file, n) => (isUrl(n) ? n : asset(file, `img/menu/${n}.jpg`));
const srcset = (file, n) => (isUrl(n) ? "" : ` srcset="${imgSm(file, n)} 800w, ${imgLg(file, n)} 1600w"`);
// pic = { file, name }: a real photo (falls back to the placeholder art)
const art = (colors, label, cls = "", pic = null) => pic && pic.name
  ? `<div class="art art--photo ${cls}"><img src="${imgSm(pic.file, pic.name)}"${srcset(pic.file, pic.name)} sizes="(max-width: 767px) 100vw, 50vw" alt="${esc(label)}" loading="lazy" decoding="async" /></div>`
  : `<div class="art ${cls}" style="--a:${colors[0]};--b:${colors[1]}" role="img" aria-label="${esc(label)}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="54" r="30" class="art__plate"/><circle cx="50" cy="54" r="21" class="art__food"/><path d="M30 26c4-6 10-8 20-8s16 2 20 8" class="art__steam"/></svg></div>`;

const hash = (s) => { let h = 5381; for (const ch of s) h = ((h * 33) ^ ch.codePointAt(0)) >>> 0; return h.toString(36); };
const slug = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/></svg>';
const MARK = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 30h52c0 14-11.6 24-26 24S6 44 6 30z" fill="currentColor"/><path d="M22 10c-3 5 3 8 0 13M32 8c-3 5 3 8 0 13M42 10c-3 5 3 8 0 13" stroke="currentColor" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>';
const ICON = {
  tag: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>',
  x: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  phone: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
  nav: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l18-8-8 18-2-8-8-2z"/></svg>',
  pin: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  mail: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  fb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 8h-2a1 1 0 0 0-1 1v3h3l-.5 3H12v6H9v-6H7v-3h2V9a4 4 0 0 1 4-4h2z"/></svg>',
  tt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3v11.5a3.5 3.5 0 1 1-3-3.46M14 3c.5 2.5 2.5 4.5 5 5"/></svg>',
  clock: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',  cal: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01"/></svg>',
  bag: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l-1 13H7L6 8z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/></svg>',
  home: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>',
  truck: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h11v10H2zM13 9h4l4 4v3h-8"/><circle cx="6" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/></svg>',
  info: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/></svg>',
};
// combo facts: "a, b, c" (comma + space) becomes bullet points; "3,99" (no space) stays as it is
const factValue = (v) => { const parts = String(v).split(/,\s+/).filter(Boolean); return parts.length > 1 ? `<ul class="cb__sub">${parts.map((x) => `<li>${cap(x)}</li>`).join("")}</ul>` : v; };
// combo facts: icon chosen from the English label, so it follows the item when it is moved in /admin
const factIcon = (label) => { const l = String(label).toLowerCase(); return /order/.test(l) ? ICON.cal : /pick/.test(l) ? ICON.bag : /home/.test(l) ? ICON.home : /deliver/.test(l) ? ICON.truck : ICON.info; };

/** All pages for a content object: [[file, render()], ...]. */
export function createSite(C) {
  const { site, ui, home, weekly, tour, menu, blog, reviews, videos, events, pagePhotos, offers, gift, gallery, recipes } = C;
  site.phoneHref = `tel:${site.phone.replace(/[^\d+]/g, "")}`;
  // Banner: shown while enabled and not past "until"; its id changes with the text, so a new offer shows again to people who closed the old one
  const promo = C.promo.enabled && (C.promo.fi.text || C.promo.en.text) ? { ...C.promo, id: `p${hash(C.promo.fi.text + C.promo.en.text)}` } : null;
  // Menu sections need an id for the category bar; one is made from the English name when it's empty
  menu.sections.forEach((s, i) => { if (!s.id) s.id = slug(s.en) || `s${i + 1}`; });
const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mapsQuery)}`;

/* ---------- layout ---------- */
// "On the table today" shows the first TOUR_MAX dishes of `tour` (reorder them in /admin)
const TOUR_MAX = 6;
// Header: what a guest looks for first. Footer: every page.
const NAV = [["menu.html", "menu"], ["combo.html", "combo"], ["gallery.html", "gallery"], ["offers.html", "offers"], ["giftcard.html", "gift"], ["index.html#visit", "visit"]];
const FOOT_NAV = [["index.html", "home"], ["menu.html", "menu"], ["combo.html", "combo"], ["gallery.html", "gallery"], ["recipes.html", "recipes"], ["offers.html", "offers"], ["giftcard.html", "gift"], ["cooperation.html", "coop"]];

function layout({ lang, path, title, desc, body, current, bodyClass = "" }) {
  const t = ui[lang];
  const file = outFile(lang, path);
  const L = (p) => link(file, lang, p);
  // the home page has its own contact section, so its footer skips the contact block
  const isHome = path === "index.html";
  const pr = promo && path !== "offers.html" ? promo[lang] : null;
  if (pr) bodyClass += " has-promo";
  const navLinks = NAV.map(([p, k]) => `<a href="${L(p)}"${current === p ? ' aria-current="page"' : ""}>${t.nav[k]}</a>`).join("\n          ");
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}" />
  <link rel="alternate" hreflang="fi" href="${link(file, "fi", path)}" />
  <link rel="alternate" hreflang="en" href="${link(file, "en", path)}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet" />
${bodyClass.includes("theme-noir") ? '  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600&family=Inter:ital,wght@0,400;0,500;0,600;1,400&display=swap" rel="stylesheet" />\n' : ""}  <link rel="stylesheet" href="${asset(file, "styles.css")}" />
  <link rel="icon" href="${asset(file, "favicon.svg")}" type="image/svg+xml" />
${pr ? `  <script>try{var u="${promo.until}";if(localStorage.getItem("promo-off")==="${promo.id}"||(u&&Date.now()>Date.parse(u+"T23:59:59+02:00")))document.documentElement.classList.add("promo-off")}catch(e){}</script>
` : ""}</head>
<body class="${bodyClass}" data-hours='${JSON.stringify(site.hours)}' data-t='${esc(JSON.stringify({ bk: { closed: t.bk.closed, none: t.bk.none, people: t.bk.people, person: t.bk.person, h: t.bk.h, name: t.bk.name, email: t.bk.email, phone: t.bk.phone, note: t.bk.note, date: t.bk.date, party: t.bk.party }, openNow: t.openNow, closedNow: t.closedNow, until: t.until, opens: t.opens, opensToday: t.opensToday, days: t.daysShort, openMenu: t.openMenu, closeMenu: t.closeMenu }))}'>
  <a class="skip" href="#main">${t.skip}</a>
  <header class="nav">
${pr ? `    <div class="promo" data-promo="${promo.id}">
      <div class="promo__in">
        <p class="promo__text">${ICON.tag}<span>${pr.text}</span></p>
        <a class="promo__link" href="${L("offers.html")}">${pr.link}&nbsp;→</a>
        <button class="promo__x" type="button" aria-label="${pr.close}">${ICON.x}</button>
      </div>
    </div>
` : ""}    <div class="container nav__inner">
      <a href="${L("index.html")}" class="brand">${MARK}<span>${site.name}</span></a>
      <nav id="nav-links" class="nav__links" aria-label="${t.nav.home}">
          ${navLinks}
      </nav>
      <div class="nav__end">
        <span class="nav__lang">${["en", "fi"].map((l) => l === lang ? `<a href="${link(file, l, path)}" aria-current="true" lang="${l}">${l.toUpperCase()}</a>` : `<a href="${link(file, l, path)}" hreflang="${l}" lang="${l}" aria-label="${ui[l].langName}">${l.toUpperCase()}</a>`).join('<span aria-hidden="true">|</span>')}</span>
        <a href="${L("index.html")}#visit" class="btn btn--small nav__book" data-bk-open>${t.book}</a>
        <button class="nav__toggle" aria-expanded="false" aria-controls="nav-links" aria-label="${t.openMenu}"><span></span><span></span></button>
      </div>
    </div>
  </header>

  <main id="main">
${body}
  </main>

  <footer class="footer${isHome ? " footer--home" : ""}">
    <div class="container footer__top">
${isHome ? "" : `      <a href="${L("index.html")}" class="footer__logo" aria-label="${site.name}">${MARK}<span>${site.name}</span></a>
      <address class="footer__contact">
        <a href="${mapsUrl}" target="_blank" rel="noopener">${site.address}</a>
        <a href="${site.phoneHref}">${site.phone}</a>
        <a href="mailto:${site.email}">${site.email}</a>
      </address>
      <p class="footer__open">${t.footerOpen}</p>
      <div class="footer__social">
        <a href="${site.social.instagram}" aria-label="Instagram">${ICON.ig}</a>
        <a href="${site.social.facebook}" aria-label="Facebook">${ICON.fb}</a>
        <a href="${site.social.tiktok}" aria-label="TikTok">${ICON.tt}</a>
      </div>
`}      <nav class="footer__nav" aria-labelledby="foot-explore">
        <h2 class="footer__navh" id="foot-explore">${t.nav.explore}</h2>
        <div class="footer__links">${FOOT_NAV.map(([p, k]) => `<a href="${L(p)}"${current === p ? ' aria-current="page"' : ""}>${t.nav[k]}</a>`).join("")}</div>
      </nav>
    </div>
    <div class="container footer__base">
      <p class="footer__copy">© <span data-year>2026</span> ${site.name}</p>
      <p class="footer__legal"><a href="${L("privacy.html")}"${current === "privacy.html" ? ' aria-current="page"' : ""}>${t.nav.privacy}</a><a href="${L("cookies.html")}"${current === "cookies.html" ? ' aria-current="page"' : ""}>${t.nav.cookies}</a></p>
      <p class="footer__note">${t.placeholderNote}</p>
    </div>
  </footer>

  <div class="actionbar">
    <a href="${site.phoneHref}" class="actionbar__btn actionbar__btn--call">${ICON.phone}<span>${t.call}</span></a>
    <a href="${mapsUrl}" target="_blank" rel="noopener" class="actionbar__btn actionbar__btn--map">${ICON.nav}<span>${t.map}</span></a>
  </div>
  <dialog class="bk" data-bk aria-labelledby="bk-h" data-email="${site.email}" data-name="${site.name}">
    <button class="bk__x" type="button" data-bk-close aria-label="${t.bk.close}">&times;</button>
    <h2 id="bk-h">${t.bk.h}</h2>
    <p class="bk__sub">${t.bk.sub}</p>
    <form class="bk__card" data-bk-form>
      <div class="bk__step" data-bk-step1>
        <div class="bk__top">
          <h3>${t.bk.step1}</h3>
          <span class="bk__logo">${MARK}</span>
        </div>
        <div class="bk__row">
          <label>${t.bk.date}<input type="date" name="date" data-bk-date /></label>
          <label>${t.bk.party}<select name="party" data-bk-party>${Array.from({ length: 8 }, (_, i) => `<option value="${i + 1}"${i === 1 ? " selected" : ""}>${i + 1} ${i ? t.bk.people : t.bk.person}</option>`).join("")}</select></label>
        </div>
        <h3 class="bk__h">${t.bk.times}</h3>
        <div class="bk__times" data-bk-times role="group" aria-label="${t.bk.times}"></div>
        <p class="bk__msg" data-bk-msg hidden></p>
        <p class="bk__foot"><a href="${site.phoneHref}">${t.bk.big}: ${site.phone}</a></p>
      </div>
      <div class="bk__step" data-bk-step2 hidden>
        <button class="bk__back" type="button" data-bk-back>‹ ${t.bk.back}</button>
        <div class="bk__grid">
          <div><span class="bk__lbl">${t.bk.selected}</span><p class="bk__chip" data-bk-sum></p></div>
          <label>${t.bk.name} *<input name="name" required autocomplete="name" placeholder="${t.bk.name}" /></label>
          <label>${t.bk.email} *<input name="email" type="email" required autocomplete="email" placeholder="${t.bk.email}" /></label>
          <label>${t.bk.phone}<input name="phone" type="tel" autocomplete="tel" placeholder="${t.bk.phone}" /></label>
          <label class="bk__wide">${t.bk.note}<textarea name="note" rows="2" placeholder="${t.bk.note}"></textarea></label>
        </div>
        <button class="hx__btn hx__btn--fill bk__send" type="submit">${t.bk.send}</button>
        <p class="bk__foot">${t.bk.hint}</p>
      </div>
    </form>
  </dialog>
  <script src="${asset(file, "script.js")}" defer></script>
</body>
</html>
`;
}

const pageHead = (h1, tagline, backHref, backText) => `
    <section class="page-head">
      <div class="container">
        ${backHref ? `<a class="back" href="${backHref}">${backText}</a>` : ""}
        <h1>${h1}</h1>
        ${tagline ? `<p class="page-head__lead">${tagline}</p>` : ""}
      </div>
    </section>`;

const hoursList = (lang) => {
  const t = ui[lang];
  const order = [1, 2, 3, 4, 5, 6, 0];
  return `<dl class="hours">${order.map((d) => {
    const h = site.hours[d];
    return `<div data-day="${d}"><dt>${t.days[d]}</dt><dd>${h ? `${hhmm(h[0])}–${hhmm(h[1])}` : t.closed}</dd></div>`;
  }).join("")}</dl>`;
};

/* ---------- pages ---------- */
function pageHome(lang) {
  const c = home[lang], t = ui[lang], path = "index.html", file = outFile(lang, path);
  const L = (p) => link(file, lang, p);
  const body = `
    <section class="hx">
      <div class="hx__bg" aria-hidden="true">
        ${home.heroPhotos.map((n, i) => n ? `<img class="hx__pic hx__pic--${["l", "c", "r"][i]}" src="${imgSm(file, n)}"${srcset(file, n)} sizes="50vw" alt="" decoding="async" />` : "").join("")}
      </div>
      <div class="hx__inner">
        <span class="hx__mark">${MARK}<span>${site.name}</span></span>
        <p class="hx__over">${c.overline}</p>
        <h1><span class="hx__l1">${c.h1Lines[0]}</span> <span class="hx__l2">${c.h1Lines[1]}</span></h1>
        <p class="hx__sub">${c.sub}</p>
        <div class="hx__cta">
          <a href="${L("menu.html")}" class="hx__btn hx__btn--fill">${t.viewMenu}</a>
          <a href="#visit" class="hx__btn hx__btn--line" data-bk-open>${t.book}</a>
        </div>
        <p class="hx__meta"><a href="${site.phoneHref}">${site.phone}</a><span class="status" data-status></span></p>
      </div>
      <a href="#about" class="hx__scroll">${t.scroll}<span aria-hidden="true"></span></a>
    </section>

    <section class="about" id="about">
      <div class="container">
        ${c.intro.map((b, i) => `
        <div class="split${i % 2 ? " split--flip" : ""}">
          ${art(i ? ["#6b1f3a", "#c9a06b"] : ["#e9d6b0", "#a8521f"], b.ph, "art--tall", { file, name: home.introPhotos[i] })}
          <div class="split__copy">
            <h2>${b.h}</h2>
            ${b.p.map((p) => `<p>${p}</p>`).join("\n            ")}
          </div>
        </div>`).join("")}
      </div>
    </section>

    <section class="tour">
      <div class="container">
        <div class="section-head">
          <p class="overline">${c.tourOver}</p>
          <h2>${c.tourH}</h2>
        </div>
        <ul class="tour__grid">
          ${tour.slice(0, TOUR_MAX).map((d) => `<li class="tour__card">${art(d.colors, lang === "fi" ? d.fi : d.en, "", { file, name: d.photo })}<h3>${lang === "fi" ? d.fi : d.en}</h3><p>${lang === "fi" ? d.fiLine : d.enLine}</p></li>`).join("\n          ")}
        </ul>
        <a href="${L("menu.html")}" class="btn btn--outline">${t.viewMenu} →</a>
      </div>
    </section>

    <section class="quote">
      <div class="container">
        <blockquote><p>“${c.quote.q}”</p><footer>— ${c.quote.by}</footer></blockquote>
      </div>
    </section>


    <section class="visit" id="visit">
      <div class="container">
        <div class="visit__head">
          <p class="hx__over">${c.visitOver}</p>
          <h2>${c.visitH}</h2>
          <p>${c.visitP}</p>
          <a href="mailto:${site.email}?subject=${encodeURIComponent(c.form.h)}" class="hx__btn visit__cta" data-bk-open>${t.book}</a>
        </div>
        <ul class="vinfo">
          <li><span class="hrs__icon">${ICON.pin}</span><div><h3>${c.addressH}</h3><a href="${mapsUrl}" target="_blank" rel="noopener">${site.address}</a></div></li>
          <li><span class="hrs__icon">${ICON.phone}</span><div><h3>${c.phoneH}</h3><a href="${site.phoneHref}">${site.phone}</a></div></li>
          <li><span class="hrs__icon">${ICON.mail}</span><div><h3>${c.emailH}</h3><a href="mailto:${site.email}">${site.email}</a></div></li>
          <li><span class="hrs__icon">${ICON.ig}</span><div><h3>Instagram</h3><a href="${site.social.instagram}" target="_blank" rel="noopener">${lang === "fi" ? "Seuraa meitä" : "Follow us"}</a></div></li>
        </ul>
        <div class="visit__grid">
          <div class="card hrs">
            <div class="hrs__head">
              <span class="hrs__icon">${ICON.clock}</span>
              <h3>${c.hoursH}</h3>
              <span class="status" data-status></span>
            </div>
            ${hoursList(lang)}
          </div>
          <div class="visit__map">
            <iframe title="${c.contactH}: ${site.address}" src="https://maps.google.com/maps?q=${encodeURIComponent(site.mapsQuery)}&z=15&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
            <a class="visit__maplink" href="${mapsUrl}" target="_blank" rel="noopener">${t.map} ↗</a>
          </div>
        </div>
      </div>
    </section>`;
  return layout({ lang, path, title: c.title, desc: c.desc, body, current: path, bodyClass: "is-home theme-noir" });
}

function pageMenu(lang) {
  // Dark "noir" menu: full-screen hero, centred column, bilingual names and descriptions.
  const c = menu[lang], path = "menu.html", file = outFile(lang, path);
  const li = lang === "fi" ? 0 : 1;   // legend entries are [fi, en]
  const other = lang === "fi" ? "en" : "fi";
  // dish photo where one exists (item.photo)
  const item = (it) => {
    const { en, fi, vi: ka, descEn: dEn, descFi: dFi, price: p, tags, photo: ph, best } = it;
    const size = lang === "fi" ? it.sizeFi : it.sizeEn;
    const names = { fi, en };
    const name = names[lang] === names[other] ? names[lang] : `${names[lang]} / ${names[other]}`;
    const desc = { fi: dFi, en: dEn };
    const diet = tags.filter((g) => g !== "★");
    return `<article class="mn-item${ph ? " has-thumb" : ""}${best ? " is-best" : ""}">
          ${ph ? `<button type="button" class="mn-zoom" data-full="${imgLg(file, ph)}" data-name="${esc(names[lang])}" data-vi="${esc(ka && ka !== en ? ka : "")}" data-price="${price(p, lang)}" aria-haspopup="dialog" aria-label="${esc(names[lang])}">${art(["#000", "#000"], names[lang], "mn-thumb", { file, name: ph })}</button>` : ""}
          <div class="mn-item__body">
            ${best ? `<p class="mn-best"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 3.5-1.6 5.2-1.6 8 0 1.5 1 2.6 2.3 2.6 1.6 0 2.5-1.3 2.3-3.4 2.4 1.8 4 4.4 4 7.1C19 20 15.9 23 12 23s-7-3-7-6.7C5 10.6 10.3 7.6 12 2z"/></svg>${menu.bestLabel[li]}</p>` : ""}
            <div class="mn-item__top"><h3>${name}</h3><span class="mn-price">${price(p, lang)}</span></div>
            ${ka && ka !== fi && ka !== en ? `<p class="mn-item__alt">${ka}</p>` : ""}
            <p class="mn-item__desc">${desc[lang]}</p>
            <p class="mn-item__desc mn-item__desc--other" lang="${other}">${desc[other]}</p>
            ${size || tags.length ? `<p class="mn-chips">${size ? `<span>${size}</span>` : ""}${tags.includes("★") ? `<span class="mn-chip--star">★ ${menu.legend["★"][li].split(",")[0]}</span>` : ""}${diet.length ? `<abbr class="mn-chip--diet" title="${diet.map((g) => menu.legend[g][li]).join(", ")}">${diet.join(", ")}</abbr>` : ""}</p>` : ""}
          </div>
        </article>`;
  };
  const body = `
    <section class="mn-hero">
      <div class="mn-hero__inner">
        <span class="mn-hero__mark">${MARK}</span>
        <h1>${c.h1}</h1>
        <p>${c.tagline}</p>
      </div>
    </section>
    <div class="mn">
      <nav class="mn-cats" aria-label="${c.catsLabel}" data-cats>
        <div class="mn-cats__track">
          <span class="mn-cats__ind" aria-hidden="true"></span>
          ${menu.sections.map((s, i) => `<a class="mn-cats__a" href="#${s.id}"${i === 0 ? ' aria-current="true"' : ""}>${s[lang]}</a>`).join("\n          ")}
        </div>
      </nav>
      ${menu.sections.map((s) => `
      <section class="mn-sec" id="${s.id}" aria-labelledby="h-${s.id}">
        <h2 class="mn-sec__h" id="h-${s.id}"><span>${s[lang] === s[other] ? s[lang] : `${s[lang]} / ${s[other]}`}</span></h2>
        ${s.lead && s.lead[lang] ? `<p class="mn-sec__lead">${s.lead[lang]}</p>` : ""}
        ${s.items.map(item).join("\n        ")}
      </section>`).join("")}
      <aside class="mn-legend">
        <dl>${Object.entries(menu.legend).map(([k, v]) => `<div><dt>${k}</dt><dd>${v[li]}</dd></div>`).join("")}</dl>
        <p>${c.vat} ${c.note.replace(/\.$/, "")}: <a href="${site.phoneHref}">${site.phone}</a>.</p>
      </aside>
    </div>
    ${lightbox(lang)}`;
  return layout({ lang, path, title: c.title, desc: c.desc, body, current: path, bodyClass: "theme-noir" });
}

function pageBlog(lang) {
  const c = blog[lang], t = ui[lang], path = "blog.html", file = outFile(lang, path);
  const body = `${pageHead(c.h1, c.tagline)}
    <div class="container">
      <ul class="posts">
        ${blog.posts.map((p) => `<li class="post-card">
          <a href="${link(file, lang, `blog/${p.slug}.html`)}">
            ${art(p.colors, p[lang].h, "", { file, name: pagePhotos.blog[p.slug] })}
            <div class="post-card__body">
              <p class="post-card__meta"><time datetime="${p.date}">${fmtDate(p.date, lang, { day: "numeric", month: "long", year: "numeric" })}</time> · ${p.mins} ${t.minRead}</p>
              <h2>${p[lang].h}</h2>
              <p>${p[lang].ex}</p>
              <span class="more">${t.readMore} →</span>
            </div>
          </a>
        </li>`).join("\n        ")}
      </ul>
    </div>`;
  return layout({ lang, path, title: c.title, desc: c.desc, body, current: path });
}

function pagePost(lang, p) {
  const t = ui[lang], path = `blog/${p.slug}.html`, file = outFile(lang, path);
  const body = `
    <article class="post">
      <div class="container container--narrow">
        <a class="back" href="${link(file, lang, "blog.html")}">${t.back}</a>
        <p class="post-card__meta"><time datetime="${p.date}">${fmtDate(p.date, lang, { day: "numeric", month: "long", year: "numeric" })}</time> · ${p.mins} ${t.minRead}</p>
        <h1>${p[lang].h}</h1>
        <p class="post__lead">${p[lang].ex}</p>
        ${art(p.colors, p[lang].h, "art--wide", { file, name: pagePhotos.blog[p.slug] })}
        ${p[lang].body.map((x) => `<p>${x}</p>`).join("\n        ")}
        <div class="post__cta">
          <a href="${link(file, lang, "index.html")}#visit" class="btn">${t.book}</a>
          <a href="${link(file, lang, "menu.html")}" class="btn btn--outline">${t.viewMenu}</a>
        </div>
      </div>
    </article>`;
  return layout({ lang, path, title: `${p[lang].h} | ${site.name}`, desc: p[lang].ex, body, current: "blog.html" });
}

function pageReviews(lang) {
  const c = reviews[lang], t = ui[lang], path = "reviews.html";
  const avg = reviews.items.reduce((a, r) => a + r.stars, 0) / reviews.items.length;
  const stars = (n) => `<span class="stars" aria-label="${n}/5">${Array.from({ length: 5 }, (_, i) => `<span class="${i < n ? "on" : ""}">${STAR}</span>`).join("")}</span>`;
  const body = `${pageHead(c.h1, c.tagline)}
    <div class="container">
      <p class="banner">${c.banner}</p>
      <div class="rating">
        <p class="rating__num">${avg.toFixed(1).replace(".", lang === "fi" ? "," : ".")}</p>
        ${stars(Math.round(avg))}
        <a class="btn btn--outline" href="${mapsUrl}" target="_blank" rel="noopener">${c.cta} ↗</a>
      </div>
      <ul class="reviews">
        ${reviews.items.map((r) => `<li class="review">${stars(r.stars)}<blockquote>“${r[lang]}”</blockquote><p class="review__by">${r.name} <span class="review__sample">${t.sample}</span></p></li>`).join("\n        ")}
      </ul>
    </div>`;
  return layout({ lang, path, title: c.title, desc: c.desc, body, current: path });
}

function pageVideos(lang) {
  const c = videos[lang], path = "videos.html", file = outFile(lang, path);
  const body = `${pageHead(c.h1, c.tagline)}
    <div class="container">
      <ul class="videos">
        ${videos.items.map((v, vi) => `<li><button class="video" type="button" data-youtube="${v.youtube}" data-title="${esc(v[lang])}">
          ${art(v.colors, v[lang], "art--wide", { file, name: pagePhotos.videos[vi] })}
          <span class="video__play">${ICON.play}</span>
          <span class="video__dur">${v.mins}</span>
          <span class="video__title">${v[lang]}</span>
        </button></li>`).join("\n        ")}
      </ul>
    </div>
    <dialog class="player" data-soon="${esc(c.soon)}">
      <form method="dialog"><button class="player__close" aria-label="${ui[lang].closeMenu.split(" ")[0]}">✕</button></form>
      <div class="player__frame"></div>
      <p class="player__title"></p>
    </dialog>`;
  return layout({ lang, path, title: c.title, desc: c.desc, body, current: path });
}

function pageEvents(lang) {
  const c = events[lang], t = ui[lang], path = "events.html", file = outFile(lang, path);
  const sorted = [...events.items].sort((a, b) => a.date.localeCompare(b.date));
  const card = (e) => `<li class="event" data-date="${e.date}">
          <div class="event__date"><span>${fmtDate(e.date, lang, { day: "numeric" })}</span><small>${fmtDate(e.date, lang, { month: "short" }).replace(".", "")}</small></div>
          <div class="event__body">
            <p class="event__meta">${fmtDate(e.date, lang, { weekday: "long" })} ${e.time} · ${e.price} € ${c.perPerson}</p>
            <h2>${e[lang][0]}</h2>
            <p>${e[lang][1]}</p>
          </div>
          <a class="btn btn--outline event__cta" href="${link(file, lang, "index.html")}#visit">${c.reserve}</a>
        </li>`;
  const body = `${pageHead(c.h1, c.tagline)}
    <div class="container events">
      <h2 class="events__h">${c.upcoming}</h2>
      <ul class="events__list" data-upcoming>
        ${sorted.map(card).join("\n        ")}
      </ul>
      <p class="events__none" data-none hidden>${c.none}</p>
      <h2 class="events__h" data-past-h hidden>${c.past}</h2>
      <ul class="events__list events__list--past" data-past></ul>
    </div>`;
  return layout({ lang, path, title: c.title, desc: c.desc, body, current: path });
}

/* ---------- offers, gift card, gallery (content from landing-pho) ---------- */
const subHero = (h1, tagline) => `
    <section class="mn-hero mn-hero--sm">
      <div class="mn-hero__inner">
        <span class="mn-hero__mark">${MARK}</span>
        <h1>${h1}</h1>
        ${tagline ? `<p>${tagline}</p>` : ""}
      </div>
    </section>`;

const lightbox = (lang) => {
  const c = gallery[lang];
  return `<dialog class="lb" data-lb aria-label="${c.h1}">
      <button type="button" class="lb__close" data-lb-close aria-label="${c.close}">×</button>
      <button type="button" class="lb__nav lb__nav--prev" data-lb-step="-1" aria-label="${c.prev}">‹</button>
      <figure class="lb__fig"><img alt="" data-lb-img /><figcaption><b data-lb-name></b><span data-lb-vi></span><span class="lb__price" data-lb-price></span></figcaption></figure>
      <button type="button" class="lb__nav lb__nav--next" data-lb-step="1" aria-label="${c.next}">›</button>
    </dialog>`;
};

function pageOffers(lang) {
  const c = offers[lang], t = ui[lang], path = "offers.html", file = outFile(lang, path);
  const deal = (d, id, cls = "") => `
      <section class="deal${cls}" id="${id}" aria-labelledby="${id}-h">
        <div class="deal__head">
          <p class="deal__when">${d.when}</p>
          <h3 id="${id}-h">${d.h}${d.price ? ` <span class="deal__price">${d.price}</span>` : ""}</h3>
        </div>
        <ul class="deal__list">${d.items.map(([n, was, now]) => `
          <li><span>${n}</span><span class="deal__p"><s>${was}</s> ${now}</span></li>`).join("")}
        </ul>
      </section>`;
  const body = `${subHero(c.h1, c.tagline)}
    <div class="pg">
      <h2 class="mn-sec__h"><span>${c.thisWeek}</span></h2>${deal(c.opening, "opening")}
      <h2 class="mn-sec__h"><span>${c.nextWeek}</span></h2>${deal(c.week2, "week-two", " deal--alt")}
      <h2 class="mn-sec__h"><span>${c.everyWeek}</span></h2>
      <div class="weekly">${c.weekly.map((w) => `
        <article class="weekly__card"><p class="deal__when">${w.when}</p><h3>${w.h}</h3><p>${w.p}</p></article>`).join("")}
      </div>
      <div class="pg__cta">
        <a href="${link(file, lang, "index.html")}#visit" class="hx__btn hx__btn--fill" data-bk-open>${t.book}</a>
        <a href="${link(file, lang, "giftcard.html")}" class="hx__btn hx__btn--line">${t.nav.gift}</a>
      </div>
    </div>`;
  return layout({ lang, path, title: c.title, desc: c.desc, body, current: path, bodyClass: "theme-noir" });
}

function pageGift(lang) {
  const c = gift[lang], path = "giftcard.html";
  const body = `${subHero(c.h1, "")}
    <div class="pg">
      <div class="gift">
        <div class="gift__copy" data-gift>
          <p class="gift__label" id="gift-amounts">${c.amounts}</p>
          <ul class="gift__amounts" aria-labelledby="gift-amounts">${gift.amounts.map((a) => `
            <li><button type="button" class="gift__amount" aria-pressed="${a === gift.start}" data-value="${a}">${a} €</button></li>`).join("")}
            <li><button type="button" class="gift__amount gift__amount--other" aria-pressed="false" data-value="custom" aria-controls="gift-custom-wrap">${c.other}</button></li>
          </ul>
          <div class="gift__custom" id="gift-custom-wrap" hidden>
            <label for="gift-custom">${c.customLabel}</label>
            <div class="gift__field"><input id="gift-custom" type="number" inputmode="numeric" min="${gift.min}" max="${gift.max}" step="1" placeholder="80" /><span aria-hidden="true">€</span></div>
            <p class="gift__err" hidden>${c.customErr}</p>
          </div>
          <p class="gift__p">${c.p}</p>
          <dl class="gift__facts"><div><dt>${c.valid}</dt><dd>${c.validV}</dd></div></dl>
          <p class="gift__buy">${c.buy}</p>
        </div>
        <div class="giftcard" aria-hidden="true">
          <div class="giftcard__top"><span class="giftcard__brand">${MARK}${site.name}</span><span class="giftcard__label">${c.h1}</span></div>
          <div class="giftcard__bottom">
            <span class="giftcard__value" data-gift-value>${gift.start} €</span>
            <svg class="giftcard__qr" viewBox="0 0 21 21" shape-rendering="crispEdges"><path fill="currentColor" d="M0 0h7v7H0zM1 1v5h5V1zM2 2h3v3H2zM14 0h7v7h-7zM15 1v5h5V1zM16 2h3v3h-3zM0 14h7v7H0zM1 15v5h5v-5zM2 16h3v3H2zM8 0h1v2H8zM10 1h2v1h-2zM9 3h2v2H9zM12 4h1v3h-1zM8 6h2v1H8zM8 8h3v1H8zM12 8h2v2h-2zM15 8h2v1h-2zM18 8h3v1h-3zM0 8h2v1H0zM3 9h3v1H3zM9 10h2v2H9zM13 11h3v1h-3zM17 10h2v2h-2zM1 11h2v2H1zM5 11h2v1H5zM8 13h1v3H8zM10 13h3v1h-3zM14 13h2v2h-2zM18 13h3v1h-3zM11 15h2v2h-2zM16 16h3v1h-3zM9 17h1v2H9zM13 18h2v1h-2zM17 18h1v3h-1zM19 19h2v2h-2zM11 20h3v1h-3z"/></svg>
          </div>
        </div>
      </div>
    </div>`;
  return layout({ lang, path, title: c.title, desc: c.desc, body, current: path, bodyClass: "theme-noir" });
}

// every photographed dish, in menu order; two big tiles keep a 4-column grid full (26 photos + 2×3 extra cells = 32)
const GAL_BIG = ["pho-dac-biet", "bunthitnuong"];

function pageGallery(lang) {
  const c = gallery[lang], path = "gallery.html", file = outFile(lang, path);
  const all = menu.sections.flatMap((s) => s.items);
  const items = all.filter((it) => it.photo).map((it) => ({ name: lang === "fi" ? it.fi : it.en, vi: it.vi && it.vi !== it.en ? it.vi : "", price: price(it.price, lang), ph: it.photo }));
  const img = (n, w) => (w === 800 ? imgSm(file, n) : imgLg(file, n));
  const body = `${subHero(c.h1, c.tagline)}
    <div class="pg pg--wide">
      <div class="gal">${items.map((g, i) => `
        <button type="button" class="gal__item${GAL_BIG.includes(g.ph) ? " gal__item--big" : ""}" data-gal="${i}" data-full="${img(g.ph, 1600)}" data-name="${esc(g.name)}" data-vi="${esc(g.vi)}" data-price="${g.price}" aria-haspopup="dialog">
          <img src="${img(g.ph, 800)}" alt="${esc(g.name)}" loading="lazy" decoding="async" />
          <span class="gal__cap"><b>${g.name}</b><span>${g.price}</span></span>
        </button>`).join("")}
      </div>
    </div>
    ${lightbox(lang)}`;
  return layout({ lang, path, title: c.title, desc: c.desc, body, current: path, bodyClass: "theme-noir" });
}

// Combo page: weekday lunches (text from home.{lang}.story*, dishes from weekly)
function pageCombo(lang) {
  const c = home[lang], t = ui[lang], path = "combo.html", file = outFile(lang, path);
  const lead = c.story.find((p) => typeof p === "string");
  const body = `${subHero(c.storyH, lead || "")}
    <section class="story cb cb--page">
      <div class="container">
        <div class="cb__text">${c.story.filter((p) => p !== lead).map((p) => Array.isArray(p) ? `<ul class="cb__facts">${p.map(([k, v], n) => `<li><i class="cb__ic">${factIcon(home.en.story[1]?.[n]?.[0] || k)}</i><span>${k}</span>${factValue(v)}</li>`).join("")}</ul>` : `<p>${p}</p>`).join("")}</div>
        <div class="wk">
          <div class="wk__head"><h3>${c.signatureH}</h3><span>${c.signatureNote}</span></div>
          <ol class="wk__list">${weekly.map((dishes, i) => `
            <li class="wk__row" data-wd="${i + 1}">
              <p class="wk__day">${cap(t.daysShort[i + 1])}<em class="wk__today">${c.signatureToday}</em></p>
              <div class="wk__opts">${dishes.map(({ vi, [lang]: sub, photo: ph }) => `
                <figure class="wk__opt">
                  ${ph ? `<button type="button" class="wk__zoom" data-full="${imgLg(file, ph)}" data-name="${esc(vi)}" data-vi="${esc(sub)}" data-price="" aria-haspopup="dialog" aria-label="${esc(vi)}"><img class="wk__img" src="${imgSm(file, ph)}" alt="" loading="lazy" decoding="async" /></button>` : `<span class="wk__img wk__img--ph" aria-hidden="true">${MARK}</span>`}
                  <figcaption><span class="wk__vi">${vi}</span><span class="wk__sub">${sub}</span></figcaption>
                </figure>`).join(`<span class="wk__or">${c.signatureOr}</span>`)}
              </div>
            </li>`).join("")}
          </ol>
        </div>
      </div>
    </section>
    ${lightbox(lang)}`;
  return layout({ lang, path, title: `${c.storyH.replace(/&nbsp;/g, " ")} | ${site.name}, Oulu`, desc: String(lead || c.storyH).replace(/&nbsp;/g, " "), body, current: path, bodyClass: "theme-noir" });
}

function pageRecipes(lang) {
  const r = recipes.page, path = "recipes.html", file = outFile(lang, path);
  const all = menu.sections.flatMap((s) => s.items);
  const thumb = (vi) => { const it = all.find((x) => x.vi === vi); return it && it.photo; };
  const L = (o) => o[lang];
  const body = `${subHero(L(r.h1), L(r.intro))}
    <div class="pg">
      <p class="rc-note" role="note">${L(r.note)}</p>
      ${recipes.sections.map((sec, si) => `
      <section class="rc-sec" aria-labelledby="rc-${si}">
        <h2 class="mn-sec__h" id="rc-${si}"><span>${L(sec.group)}</span></h2>
        ${L(sec.steps).some(Boolean) ? `<div class="rc-cook">
          <div>
            <h3 class="rc-h">${L(r.hCook)}</h3>
            <ol class="rc-steps">${L(sec.steps).filter(Boolean).map((x) => `<li>${x}</li>`).join("")}</ol>
          </div>
          ${sec.video ? `<div class="rc-video" data-yt="${sec.video.yt}" data-title="${esc(sec.video.title)}">${sec.video.yt
            ? `<button type="button" class="rc-play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg><span>${L(r.play)}</span><small>${L(r.ytNote)}</small></button>`
            : `<p class="rc-soon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg><span>${L(r.soon)}</span></p>`}</div>` : ""}
        </div>` : ""}
        <div class="rc-list">${sec.dishes.map((d) => { const ph = thumb(d.vi); return `
          <details class="rc">
            <summary>
              ${ph ? `<img class="rc__img" src="${imgSm(file, ph)}" alt="" loading="lazy" decoding="async" />` : `<span class="rc__img rc__img--none" aria-hidden="true">${MARK}</span>`}
              <span class="rc__name"><b>${L(d.name)}</b><span lang="vi">${d.vi}</span></span>
              <svg class="rc__chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
            </summary>
            <div class="rc__body">
              ${L(d.ing) ? `<h3 class="rc-h">${L(r.hIng)}</h3><p>${L(d.ing)}</p>` : ""}
              ${d.al.some(L) ? `<p class="rc__al"><span>${L(r.al)}</span> ${d.al.filter(L).map((a) => `<span class="rc__tag">${L(a)}</span>`).join("")}</p>` : ""}
              ${L(d.eat).some(Boolean) ? `<h3 class="rc-h">${L(r.hEat)}</h3><ul class="rc-eat">${L(d.eat).filter(Boolean).map((x) => `<li>${x}</li>`).join("")}</ul>` : ""}
            </div>
          </details>`; }).join("")}
        </div>
      </section>`).join("")}
    </div>`;
  return layout({ lang, path, title: `${L(r.h1)} | ${site.name}, Oulu`, desc: L(r.intro), body, current: path, bodyClass: "theme-noir" });
}

function pageCoop(lang) {
  const L = (k) => coop[k][lang], path = "cooperation.html";
  const body = `${subHero(L("h2"), L("sub"))}
    <div class="pg">
      <ul class="coop">${[1, 2, 3, 4].map((n) => `
        <li class="coop__item"><span class="coop__n">0${n}</span><h3>${L(`c${n}`)}</h3><p>${L(`c${n}d`)}</p></li>`).join("")}
      </ul>
      <div class="pg__cta"><a class="hx__btn hx__btn--fill" href="mailto:${site.email}?subject=${encodeURIComponent(`${L("h2")} - ${site.name}`)}">${L("cta")}</a></div>
    </div>`;
  return layout({ lang, path, title: `${L("h2")} | ${site.name}, Oulu`, desc: L("sub"), body, current: path, bodyClass: "theme-noir" });
}

function pagePolicy(lang, which) {
  const p = policies[which][lang], path = `${which}.html`;
  const body = `${subHero(p.h1, "")}
    <div class="pg"><div class="policy">${p.body.replaceAll("{email}", site.email)}</div></div>`;
  return layout({ lang, path, title: `${p.h1} | ${site.name}`, desc: p.h1, body, current: path, bodyClass: "theme-noir" });
}

function page404() {
  const body = `
    <section class="page-head page-head--center">
      <div class="container">
        <p class="overline">404</p>
        <h1>Sivua ei löytynyt</h1>
        <p class="page-head__lead" lang="en">Page not found.</p>
        <div class="hero__cta"><a class="btn" href="/">Etusivulle</a><a class="btn btn--outline" href="/menu.html">Ruokalista</a></div>
      </div>
    </section>`;
  return layout({ lang: "fi", path: "404.html", title: `404 | ${site.name}`, desc: "", body });
}

  const pages = [];
  for (const lang of LANGS) {
    pages.push([outFile(lang, "index.html"), () => pageHome(lang)]);
    pages.push([outFile(lang, "menu.html"), () => pageMenu(lang)]);
    pages.push([outFile(lang, "combo.html"), () => pageCombo(lang)]);
    pages.push([outFile(lang, "blog.html"), () => pageBlog(lang)]);
    for (const p of blog.posts) pages.push([outFile(lang, `blog/${p.slug}.html`), () => pagePost(lang, p)]);
    pages.push([outFile(lang, "offers.html"), () => pageOffers(lang)]);
    pages.push([outFile(lang, "giftcard.html"), () => pageGift(lang)]);
    pages.push([outFile(lang, "gallery.html"), () => pageGallery(lang)]);
    pages.push([outFile(lang, "recipes.html"), () => pageRecipes(lang)]);
    pages.push([outFile(lang, "cooperation.html"), () => pageCoop(lang)]);
    pages.push([outFile(lang, "privacy.html"), () => pagePolicy(lang, "privacy")]);
    pages.push([outFile(lang, "cookies.html"), () => pagePolicy(lang, "cookies")]);
    pages.push([outFile(lang, "reviews.html"), () => pageReviews(lang)]);
    pages.push([outFile(lang, "videos.html"), () => pageVideos(lang)]);
    pages.push([outFile(lang, "events.html"), () => pageEvents(lang)]);
  }
  // 404 is served at any URL depth, so its own links must be root-absolute
  pages.push(["404.html", () => page404().replace(/(href|src)="(?!https?:|\/|#|mailto:|tel:)([^"]+)"/g, '$1="/$2"')]);
  return pages;
}
