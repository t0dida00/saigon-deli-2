(() => {
  const T = JSON.parse(document.body.dataset.t || "{}");
  const hours = JSON.parse(document.body.dataset.hours || "[]");
  const pad = (n) => String(n).padStart(2, "0");
  const fill = (s, v) => s.replace("{t}", v.t || "").replace("{d}", v.d || "");

  document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });

  // Old links to the home page's combo section (#combo) go to the Combo page
  if (location.hash === "#combo" && document.body.classList.contains("is-home")) {
    const to = document.querySelector('.nav__links a[href*="combo"]');
    if (to) location.replace(to.href);
  }

  // Header: border on scroll, mobile menu
  const nav = document.querySelector(".nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Offer banner: its height pushes the page down; closing it is remembered per offer id
  const promo = document.querySelector("[data-promo]");
  if (promo) {
    const root = document.documentElement;
    const setH = () => root.style.setProperty("--promo-h", `${promo.scrollHeight}px`);
    setH();
    window.addEventListener("resize", setH);
    promo.querySelector(".promo__x").addEventListener("click", () => {
      root.classList.add("promo-off");
      try { localStorage.setItem("promo-off", promo.dataset.promo); } catch (e) {}
    });
  }
  const toggle = document.querySelector(".nav__toggle");
  const links = document.getElementById("nav-links");
  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? T.closeMenu : T.openMenu);
    links.classList.toggle("is-open", open);
    if (open) nav.classList.add("is-scrolled"); else onScroll();
  };
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  links.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });

  // Open now / closed (Helsinki time)
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Helsinki" }));
  const day = now.getDay();
  const hr = now.getHours() + now.getMinutes() / 60;
  let text, open = false;
  const today = hours[day];
  if (today && hr >= today[0] && hr < today[1]) { open = true; text = `${T.openNow} · ${fill(T.until, { t: pad(today[1]) + ":00" })}`; }
  else if (today && hr < today[0]) text = `${T.closedNow} · ${fill(T.opensToday, { t: pad(today[0]) + ":00" })}`;
  else {
    for (let i = 1; i <= 7; i++) {
      const d = (day + i) % 7;
      if (hours[d]) { text = `${T.closedNow} · ${fill(T.opens, { d: T.days[d], t: pad(hours[d][0]) + ":00" })}`; break; }
    }
  }
  document.querySelectorAll("[data-status]").forEach((el) => { el.textContent = text || ""; el.classList.toggle("is-open", open); });
  document.querySelectorAll(`.hours [data-day="${day}"]`).forEach((el) => el.classList.add("is-today"));

  // Booking request: opens the guest's email app with the details filled in
  const book = document.querySelector("[data-book]");
  if (book) {
    book.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = new FormData(book);
      const lines = [...f.entries()].filter(([, v]) => v).map(([k, v]) => `${book.querySelector(`[name="${k}"]`).closest("label").firstChild.textContent.trim()}: ${v}`);
      location.href = `mailto:${book.dataset.email}?subject=${encodeURIComponent(book.dataset.subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
    });
    const date = book.querySelector('[name="date"]');
    if (date) date.min = new Date().toISOString().slice(0, 10);
  }

  // Menu page: highlight the section in view
  const cats = [...document.querySelectorAll(".cats a")];
  if (cats.length && "IntersectionObserver" in window) {
    const row = document.querySelector(".cats__row");
    const secs = cats.map((a) => document.querySelector(a.hash)).filter(Boolean);
    const mark = () => {
      const offset = nav.offsetHeight + row.offsetHeight + 24;
      let cur = secs[0];
      for (const s of secs) if (s.getBoundingClientRect().top <= offset) cur = s;
      cats.forEach((a) => {
        const on = a.hash === "#" + cur.id;
        if (on) { a.setAttribute("aria-current", "true"); if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: a.offsetLeft - 16, behavior: "smooth" }); }
        else a.removeAttribute("aria-current");
      });
    };
    let ticking = false;
    window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { mark(); ticking = false; }); } }, { passive: true });
    mark();
  }

  // Videos: play in a dialog (YouTube if an id is set, otherwise "coming soon")
  const player = document.querySelector(".player");
  if (player && player.showModal) {
    const frame = player.querySelector(".player__frame");
    document.querySelectorAll(".video").forEach((b) => b.addEventListener("click", () => {
      const id = b.dataset.youtube;
      frame.innerHTML = id
        ? `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1" title="${b.dataset.title}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`
        : `<p>${player.dataset.soon}</p>`;
      player.querySelector(".player__title").textContent = b.dataset.title;
      player.showModal();
    }));
    player.addEventListener("close", () => { frame.innerHTML = ""; });
    player.addEventListener("click", (e) => { if (e.target === player) player.close(); });
  }

  // Events: move past dates to the "Past" list
  const up = document.querySelector("[data-upcoming]");
  if (up) {
    const past = document.querySelector("[data-past]");
    const todayIso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    [...up.children].filter((li) => li.dataset.date < todayIso).reverse().forEach((li) => past.append(li));
    document.querySelector("[data-past-h]").hidden = !past.children.length;
    document.querySelector("[data-none]").hidden = up.children.length > 0;
  }
})();

/* Home: reveal sections as they scroll into view. Classes are added here,
   so with no JS (or reduced motion) everything stays visible. */
(() => {
  if (!document.body.classList.contains("is-home") || !("IntersectionObserver" in window)) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const groups = [
    [".split .art", (el) => (el.closest(".split--flip") ? "rv-right" : "rv-left")],
    [".split__copy > *, .section-head > *", () => "rv-up"],
    [".tour__card, .visit__grid > .card", () => "rv-up"],
    [".cb__head > *, .cb__text > *, .cb .wk", () => "rv-up"],
    [".tour .btn, .quote blockquote", () => "rv-zoom"],
  ];
  const els = [];
  groups.forEach(([sel, kind]) => document.querySelectorAll(`main ${sel}`).forEach((el) => {
    if (el.closest(".hx")) return;
    el.classList.add("rv", kind(el));
    els.push(el);
  }));
  // stagger siblings that enter together
  els.forEach((el) => {
    const sibs = [...el.parentElement.children].filter((c) => c.classList.contains("rv"));
    el.style.setProperty("--rv-d", `${Math.min(sibs.indexOf(el), 6) * 0.09}s`);
  });
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("is-in");
    io.unobserve(e.target);
  }), { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });
  els.forEach((el) => io.observe(el));
})();

/* Booking popup: any [data-bk-open] opens it. Times come from the opening
   hours (every 15 min, last seating 1 h before closing). The request is sent
   by email; the restaurant confirms by reply. */
(() => {
  const dlg = document.querySelector("[data-bk]");
  if (!dlg || typeof dlg.showModal !== "function") return;   // no <dialog>: links keep their normal target
  const T = JSON.parse(document.body.dataset.t || "{}");
  const B = T.bk || {};
  const hours = JSON.parse(document.body.dataset.hours || "[]");
  const pad = (n) => String(n).padStart(2, "0");
  const $ = (s) => dlg.querySelector(s);
  const form = $("[data-bk-form]"), dateIn = $("[data-bk-date]"), party = $("[data-bk-party]");
  const times = $("[data-bk-times]"), msg = $("[data-bk-msg]");
  const step1 = $("[data-bk-step1]"), step2 = $("[data-bk-step2]"), sum = $("[data-bk-sum]");
  const hel = () => new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Helsinki" }));
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  let picked = null;

  const show = (n) => { step1.hidden = n !== 1; step2.hidden = n !== 2; };
  const label = () => {
    const d = new Date(dateIn.value + "T12:00");
    const n = +party.value;
    return `${T.days[d.getDay()]} ${pad(d.getDate())}/${pad(d.getMonth() + 1)} · ${picked} · ${n} ${n > 1 ? B.people : B.person}`;
  };

  const render = () => {
    times.innerHTML = ""; msg.hidden = true;
    if (!dateIn.value) return;
    const d = new Date(dateIn.value + "T12:00");
    const h = hours[d.getDay()];
    if (!h) { msg.textContent = B.closed; msg.hidden = false; return; }
    const now = hel();
    const isToday = dateIn.value === iso(now);
    const cutoff = now.getHours() * 60 + now.getMinutes() + 30;
    let free = 0;
    for (let m = h[0] * 60; m <= (h[1] - 1) * 60; m += 15) {
      const t = `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
      const b = document.createElement("button");
      b.type = "button"; b.className = "bk__t"; b.textContent = t;
      if (isToday && m < cutoff) b.disabled = true; else free++;
      b.addEventListener("click", () => { picked = t; sum.textContent = label(); show(2); form.elements.name.focus(); });
      times.append(b);
    }
    if (!free) { msg.textContent = B.none; msg.hidden = false; }
  };

  const open = (e) => {
    e.preventDefault();
    const today = iso(hel());
    dateIn.min = today;
    if (!dateIn.value || dateIn.value < today) dateIn.value = today;
    show(1); render();
    dlg.showModal();
    document.documentElement.classList.add("bk-open");
  };
  document.querySelectorAll("[data-bk-open]").forEach((a) => a.addEventListener("click", open));
  dateIn.addEventListener("change", render);
  party.addEventListener("change", () => { if (picked) sum.textContent = label(); });
  $("[data-bk-back]").addEventListener("click", () => show(1));
  const close = () => dlg.close();
  $("[data-bk-close]").addEventListener("click", close);
  dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); });   // backdrop
  dlg.addEventListener("close", () => document.documentElement.classList.remove("bk-open"));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = form.elements;
    const lines = [
      `${B.h}: ${label()}`,
      `${B.name}: ${f.name.value}`,
      `${B.email}: ${f.email.value}`,
      f.phone.value && `${B.phone}: ${f.phone.value}`,
      f.note.value && `${B.note}: ${f.note.value}`,
    ].filter(Boolean);
    location.href = `mailto:${dlg.dataset.email}?subject=${encodeURIComponent(`${B.h} · ${label()}`)}&body=${encodeURIComponent(lines.join("\n"))}`;
  });
})();

// Highlight today's row in the weekly lunch menu (Helsinki time)
(() => {
  const d = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Helsinki" })).getDay();
  document.querySelector(`.wk__row[data-wd="${d}"]`)?.classList.add("is-today");
})();

// Gift card: amount picker previews the value on the card
(() => {
  const root = document.querySelector("[data-gift]");
  if (!root) return;
  const btns = root.querySelectorAll(".gift__amount");
  const wrap = document.getElementById("gift-custom-wrap");
  const input = document.getElementById("gift-custom");
  const err = root.querySelector(".gift__err");
  const out = document.querySelector("[data-gift-value]");
  const min = +input.min, max = +input.max;
  const show = (v) => { out.textContent = `${v} €`; };
  btns.forEach((b) => b.addEventListener("click", () => {
    btns.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    const custom = b.dataset.value === "custom";
    wrap.hidden = !custom;
    if (custom) { input.focus(); if (input.value) input.dispatchEvent(new Event("input")); else show("—"); }
    else { err.hidden = true; show(b.dataset.value); }
  }));
  input.addEventListener("input", () => {
    const v = Math.round(+input.value);
    const ok = input.value !== "" && v >= min && v <= max;
    err.hidden = ok || input.value === "";
    show(ok ? v : "—");
  });
})();

// Photo viewer: gallery tiles and menu thumbnails ([data-full]) open a full-size view
(() => {
  const dlg = document.querySelector("[data-lb]");
  if (!dlg || !dlg.showModal) return;
  const items = [...document.querySelectorAll("[data-full]")];
  const img = dlg.querySelector("[data-lb-img]");
  const set = (sel, v) => { const el = dlg.querySelector(sel); el.textContent = v; el.hidden = !v; };
  let i = 0, opener = null;
  const show = (n) => {
    i = (n + items.length) % items.length;
    const d = items[i].dataset;
    img.src = d.full; img.alt = d.name;
    set("[data-lb-name]", d.name); set("[data-lb-vi]", d.vi); set("[data-lb-price]", d.price);
  };
  items.forEach((el, n) => el.addEventListener("click", () => { opener = el; show(n); dlg.showModal(); }));
  dlg.querySelectorAll("[data-lb-step]").forEach((b) => b.addEventListener("click", () => show(i + +b.dataset.lbStep)));
  dlg.querySelector("[data-lb-close]").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") show(i + 1); if (e.key === "ArrowLeft") show(i - 1); });
  dlg.addEventListener("close", () => { img.removeAttribute("src"); opener?.focus(); });
  let x0 = null;
  dlg.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  dlg.addEventListener("touchend", (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1)); x0 = null; });
})();

// Recipe videos: load YouTube (privacy-enhanced) only after the play button is pressed
document.querySelectorAll(".rc-video[data-yt]").forEach((box) => {
  const btn = box.querySelector(".rc-play");
  if (!btn) return;
  btn.addEventListener("click", () => {
    box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(box.dataset.yt)}?autoplay=1" title="${box.dataset.title}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  });
});

// Menu: sticky category bar with scroll-spy and a sliding indicator (content itself does not re-animate on click)
(() => {
  const bar = document.querySelector("[data-cats]");
  if (!bar) return;
  const track = bar.querySelector(".mn-cats__track");
  const ind = bar.querySelector(".mn-cats__ind");
  const links = [...bar.querySelectorAll(".mn-cats__a")];
  const secs = links.map((a) => document.getElementById(a.hash.slice(1)));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let current = -1, lock = false, lockTimer = 0, clickId = 0;

  // where the bar sits once stuck (also right when clicking before it has stuck)
  const offset = () => parseFloat(getComputedStyle(bar).top) + bar.offsetHeight + 20;
  const place = () => {
    const a = links[current];
    if (!a) return;
    ind.style.width = `${a.offsetWidth}px`;
    ind.style.transform = `translateX(${a.offsetLeft}px)`;
  };
  const setActive = (i) => {
    if (i === current) return;
    current = i;
    links.forEach((a, n) => (n === i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
    place();
    const a = links[i];
    const left = a.offsetLeft - (track.clientWidth - a.offsetWidth) / 2;
    track.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
  };
  const spy = () => {
    bar.classList.toggle("is-stuck", bar.getBoundingClientRect().top <= parseFloat(getComputedStyle(bar).top) + 1);
    if (lock) return;
    const y = offset() + 8;
    let i = 0;
    secs.forEach((s, n) => { if (s.querySelector(".mn-sec__h").getBoundingClientRect().top <= y) i = n; });
    // at the very bottom, the last section is the one being read
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) i = secs.length - 1;
    setActive(i);
  };

  links.forEach((a, i) => a.addEventListener("click", (e) => {
    e.preventDefault();
    const sec = secs[i];
    a.classList.remove("is-press"); void a.offsetWidth; a.classList.add("is-press");
    setActive(i);
    lock = true;
    const top = sec.querySelector(".mn-sec__h").getBoundingClientRect().top + scrollY - offset();
    scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
    history.replaceState(null, "", a.hash);
    const id = ++clickId;
    const done = () => { if (id !== clickId) return; clickId++; clearTimeout(lockTimer); removeEventListener("scrollend", done); lock = false; };
    if ("onscrollend" in window && Math.abs(top - scrollY) > 2) addEventListener("scrollend", done, { once: true });
    clearTimeout(lockTimer);
    lockTimer = setTimeout(done, 1200);
  }));

  let raf = 0;
  addEventListener("scroll", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(spy); }, { passive: true });
  addEventListener("resize", () => { place(); spy(); });
  if (location.hash) { const n = links.findIndex((a) => a.hash === location.hash); if (n >= 0) setActive(n); }
  spy();
  if (current < 0) setActive(0);
  place();
  requestAnimationFrame(() => bar.classList.add("is-ready"));
  document.fonts?.ready.then(place);
})();
