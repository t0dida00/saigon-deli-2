// All site text, in Finnish (fi, default, served at /) and English (en, served at /en/).
// Restaurant data comes from the landing-pho site (Saigon Deli, Hallituskatu 31, Oulu).
// PLACEHOLDERS: phone, email, social links, reviews, videos, events and photos are samples.
// Replace them before going live.

export const site = {
  name: "Saigon Deli",
  address: "Hallituskatu 31 L 4, 90100 Oulu",
  mapsQuery: "Hallituskatu 31, Oulu",
  phone: "+358 00 000 0000",                       // placeholder
  phoneHref: "tel:+358000000000",
  email: "info@example.com",                       // placeholder
  social: { instagram: "#", facebook: "#", tiktok: "#" },
  // weekday 0 = Sunday. null = closed. Mon–Fri 11–20, Sat 12–20, Sun closed.
  hours: [
    null, [11, 20], [11, 20], [11, 20], [11, 20], [11, 20], [12, 20],
  ],
};

export const ui = {
  fi: {
    lang: "fi", other: "en", otherLabel: "EN", langName: "Suomi",
    nav: { home: "Etusivu", menu: "Ruokalista", blog: "Blogi", reviews: "Arviot", videos: "Videot", events: "Tapahtumat", combo: "Combo", gallery: "Galleria", offers: "Tarjoukset", gift: "Lahjakortti", visit: "Käy meillä", recipes: "Reseptit", coop: "Yhteistyö", explore: "Tutustu", privacy: "Tietosuojaseloste", cookies: "Evästekäytäntö" },
    book: "Varaa pöytä", viewMenu: "Katso ruokalista", call: "Soita", map: "Kartta", openMenu: "Avaa valikko", closeMenu: "Sulje valikko",
    skip: "Siirry sisältöön", scroll: "Vieritä",
    openNow: "Avoinna nyt", closedNow: "Suljettu nyt", until: "klo {t} asti", opens: "avataan {d} klo {t}", opensToday: "avataan tänään klo {t}",
    bk: { h: "Varaa pöytä", sub: "Valitse päivä, seurueen koko ja aika. Vahvistamme varauksen sähköpostilla.", step1: "Valitse päivä ja aika", date: "Päivä", party: "Seurue", people: "henkeä", person: "henkilö", big: "Yli 8 hengen seurue? Soita meille", times: "Vapaat ajat", closed: "Olemme kiinni tänä päivänä. Valitse toinen päivä.", none: "Tälle päivälle ei ole enää aikoja.", back: "Takaisin", selected: "Valittu aika", name: "Nimi", email: "Sähköposti", phone: "Puhelin", note: "Erityistoiveet", send: "Lähetä varauspyyntö", hint: "Sähköpostiohjelmasi avautuu valmiin viestin kanssa. Varaus on voimassa, kun olemme vahvistaneet sen.", close: "Sulje" },
    days: ["Sunnuntai", "Maanantai", "Tiistai", "Keskiviikko", "Torstai", "Perjantai", "Lauantai"],
    daysShort: ["su", "ma", "ti", "ke", "to", "pe", "la"],
    closed: "Suljettu",
    footerOpen: "ma–pe 11.00–20.00 · la 12.00–20.00 · lounas ma–pe 11.00–14.30",
    rights: "Kaikki oikeudet pidätetään",
    placeholderNote: "Puhelin, sähköposti, kuvat, arviot ja tapahtumat ovat esimerkkejä.",
    readMore: "Lue lisää", back: "← Takaisin", minRead: "min lukuaika",
    sample: "Esimerkkiarvio",
    photo: "Kuva tulossa",
  },
  en: {
    lang: "en", other: "fi", otherLabel: "FI", langName: "English",
    nav: { home: "Home", menu: "Menu", blog: "Blog", reviews: "Reviews", videos: "Videos", events: "Events", combo: "Combo", gallery: "Gallery", offers: "Offers", gift: "Gift card", visit: "Visit", recipes: "Recipes", coop: "Cooperation", explore: "Explore", privacy: "Privacy policy", cookies: "Cookie policy" },
    book: "Book a table", viewMenu: "View the menu", call: "Call", map: "Map", openMenu: "Open menu", closeMenu: "Close menu",
    skip: "Skip to content", scroll: "Scroll",
    openNow: "Open now", closedNow: "Closed now", until: "until {t}", opens: "opens {d} at {t}", opensToday: "opens today at {t}",
    bk: { h: "Book your table", sub: "Choose a day, party size and time. We confirm every booking by email.", step1: "Select date and time", date: "Date", party: "Party size", people: "people", person: "person", big: "More than 8? Call us", times: "Available times", closed: "We are closed on this day. Please pick another day.", none: "No more times left on this day.", back: "Back", selected: "Selected time", name: "Name", email: "Email", phone: "Phone", note: "Special requests", send: "Send booking request", hint: "Your email app opens with the message ready. The booking holds once we confirm it.", close: "Close" },
    days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    daysShort: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    closed: "Closed",
    footerOpen: "Mon–Fri 11:00–20:00 · Sat 12:00–20:00 · lunch Mon–Fri 11:00–14:30",
    rights: "All rights reserved",
    placeholderNote: "Phone, email, photos, reviews and events are samples.",
    readMore: "Read more", back: "← Back", minRead: "min read",
    sample: "Sample review",
    photo: "Photo coming",
  },
};

/* ---------------- Home ---------------- */
export const home = {
  fi: {
    title: "Saigon Deli | Phở ja vietnamilaista ruokaa Oulussa",
    desc: "Saigon Deli tarjoilee phởta, búnia, kesärullia ja paistettuja nuudeleita osoitteessa Hallituskatu 31, Oulu. Arkilounas 11.00–14.30 hintaan 13,90 € juoman kanssa.",
    overline: "Hallituskatu 31, Oulu",
    h1: "Phở, bún ja kesärullat Oulun keskustassa",
    h1Lines: ["VN Noodle", "Oulussa"],
    sub: "Phomme pohjana on hitaasti haudutettu naudanluuliemi, paahdettu inkivääri ja tähtianis.",
    intro: [
      { h: "Liemi, joka haudutetaan hitaasti", p: ["Phomme pohjana on hitaasti haudutettu naudanluuliemi, paahdettu inkivääri ja tähtianis.", "Jokaisen kulhon kanssa tulee tuoreita yrttejä, limeä ja chiliä. Maustat kulhosi itse."], ph: "Phở-kulho" },
      { h: "Arkilounas 13,90 €", p: ["Maanantaista perjantaihin klo 11.00–14.30 mikä tahansa phở tai bún, ja ravintolassa laskettu virvoitusjuoma tai limsa kaupan päälle.", "Illalla ruokalistalta löytyy myös paistetut nuudelit, kesärullat ja setit koko ateriaksi."], ph: "Mì xào thập cẩm" },
      { h: "Phở Set alk. 18,50 €", p: ["Kaksi kesärullaa, yksi pääruoka ja lasillinen virvoitusjuomaa tai limsaa. Koko ateria yhteen hintaan.", "Phở Set Special 19,90 € talon erikoisphởlla, ja vegaaninen setti 18,50 €."], ph: "Phở Set: kesärullat, nuudelit ja juoma" },
    ],
    tourOver: "Ruokalistaltamme", tourH: "Pöydässä tänään",
    quote: { q: "Yrtit, lime ja chili tulevat aina sivussa. Jokainen kulho maustetaan omaan makuun.", by: "Saigon Deli" },
    storyOver: "Combo · viikkolounas", storyH: "Arkilounaat 54,99&nbsp;€, tuomme ne kotiisi",
    story: ["Yksi lounas päivässä maanantaista perjantaihin. Valitse jokaiselle päivälle yksi annos tilatessasi. Riisiannokset ovat myynnissä vain combossa.", [["Tilaa", "viimeistään perjantaina klo 20.00"], ["Nouto", "11.00–14.30"], ["Kotiinkuljetus", "11.30–12.30"], ["Kuljetus", "keskustassa maksuton, enintään 4 km 3,99&nbsp;€, enintään 6 km 4,99&nbsp;€ kerralta"]]],
    signatureH: "Tämän viikon ruokalista",
    signature: [["Ma", [["Bún Thịt Nướng", "Grillattua porsasta ja riisinuudeleita", "bunthitnuong"], ["Bún Bò Nam Bộ", "Etelävietnamilainen naudanliha-nuudelisalaatti", "bunbonambo"]]], ["Ti", [["Cơm Gà Xào Sả", "Sitruunaruohokanaa ja riisiä", ""], ["Cơm Gà Nướng Muối Ớt", "Suola-chili-grillikanaa ja riisiä", ""]]], ["Ke", [["Gỏi Cuốn", "Kesärullat, 4 kpl", "goicuon"]]], ["To", [["Mì Xào Tôm", "Paistetut munanuudelit katkaravuilla", "mixaotom"], ["Mì Xào Bò", "Paistetut munanuudelit naudanlihalla", "mixaobo"]]], ["Pe", [["Cơm Đậu Hũ Rau Củ Xào", "Tofua ja wokattuja vihanneksia riisillä", ""], ["Phở Xào Đậu Hũ", "Paistetut riisinuudelit tofulla", "phoxaodauhu"]]]],
    signatureOr: "tai", signatureToday: "Tänään", signatureNote: "Valitse yksi annos päivää kohden.",
    visitOver: "Yhteystiedot", visitH: "Käy meillä",
    visitP: "Pöytävaraukset puhelimitse tai sähköpostilla. Yli 8 hengen seurueet, soittakaa meille.",
    hoursH: "Aukioloajat", contactH: "Yhteystiedot", addressH: "Osoite", phoneH: "Puhelin", emailH: "Sähköposti",
    form: { h: "Varauspyyntö", name: "Nimi", date: "Päivä", time: "Aika", guests: "Henkilöä", note: "Lisätietoja", send: "Lähetä sähköpostilla", hint: "Avaa sähköpostiohjelmasi valmiin viestin kanssa. Vahvistamme varauksen vastauksella." },
  },
  en: {
    title: "Saigon Deli | Phở and Vietnamese food in Oulu",
    desc: "Saigon Deli serves phở, bún, summer rolls and stir-fried noodles at Hallituskatu 31, Oulu. Weekday lunch 11:00–14:30 for 13,90 € with a drink.",
    overline: "Hallituskatu 31, Oulu",
    h1: "Phở, bún and fresh rolls in the centre of Oulu",
    h1Lines: ["VN Noodle", "in Oulu"],
    sub: "Our phở starts with a slow-simmered beef bone broth, charred ginger and star anise.",
    intro: [
      { h: "A broth that takes its time", p: ["Our phở starts with a slow-simmered beef bone broth, charred ginger and star anise.", "Every bowl comes with fresh herbs, lime and chili on the side, so you season it your way."], ph: "A bowl of phở" },
      { h: "Weekday lunch 13,90 €", p: ["Monday to Friday 11:00–14:30, any phở or bún with a fountain soft drink or soda included.", "In the evening the menu also has stir-fried noodles, summer rolls and sets for a whole meal."], ph: "Mì xào thập cẩm" },
      { h: "Phở Set from 18,50 €", p: ["Two summer rolls, one main dish and a glass of soft drink or soda. The whole meal for one price.", "Phở Set Special 19,90 € with the house special, and a vegan set for 18,50 €."], ph: "Phở Set: summer rolls, noodles and a drink" },
    ],
    tourOver: "From our menu", tourH: "On the table today",
    quote: { q: "Herbs, lime and chili always come on the side. Every bowl is seasoned to your taste.", by: "Saigon Deli" },
    storyOver: "Combo · weekly lunch", storyH: "54,99&nbsp;€ for weekday lunches, delivered",
    story: ["One lunch a day, Monday to Friday. Pick one dish for each day when you order. The rice dishes are sold only in the combo.", [["Order by", "Friday 20:00"], ["Pick up", "11:00–14:30"], ["Home delivery", "11:30–12:30"], ["Delivery", "free in the city centre, 3,99&nbsp;€ up to 4 km, 4,99&nbsp;€ up to 6 km each time"]]],
    signatureH: "Menu this week",
    signature: [["Mon", [["Bún Thịt Nướng", "Grilled pork with rice vermicelli", "bunthitnuong"], ["Bún Bò Nam Bộ", "Southern-style beef noodle salad", "bunbonambo"]]], ["Tue", [["Cơm Gà Xào Sả", "Lemongrass chicken with rice", ""], ["Cơm Gà Nướng Muối Ớt", "Salt and chili grilled chicken with rice", ""]]], ["Wed", [["Gỏi Cuốn", "Summer rolls, 4 pcs", "goicuon"]]], ["Thu", [["Mì Xào Tôm", "Fried egg noodles with shrimp", "mixaotom"], ["Mì Xào Bò", "Fried egg noodles with beef", "mixaobo"]]], ["Fri", [["Cơm Đậu Hũ Rau Củ Xào", "Tofu and stir-fried vegetables with rice", ""], ["Phở Xào Đậu Hũ", "Stir-fried rice noodles with tofu", "phoxaodauhu"]]]],
    signatureOr: "or", signatureToday: "Today", signatureNote: "Pick one dish per day.",
    visitOver: "Contact", visitH: "Come visit",
    visitP: "Book by phone or email. Groups larger than 8, please call.",
    hoursH: "Opening hours", contactH: "Contact", addressH: "Address", phoneH: "Phone", emailH: "Email",
    form: { h: "Booking request", name: "Name", date: "Date", time: "Time", guests: "Guests", note: "Anything else", send: "Send by email", hint: "Opens your email app with the message ready. We confirm by reply." },
  },
};

// Featured dishes on the home page: [key, en name, en line, fi name, fi line, colour pair]
export const tour = [
  ["phoBo", "House special phở", "Rare beef, brisket, flank, tendon and meatballs", "Talon erikoisphở", "Raakaa nautaa, rintaa, kylkeä, jännettä ja lihapullia", ["#e9b24f", "#8a3b22"]],
  ["goiCuon", "Shrimp & pork summer rolls", "Rice paper, shrimp, pork, vermicelli and herbs", "Katkarapu-porsaskesärullat", "Riisipaperia, katkarapua, porsasta, riisinuudelia ja yrttejä", ["#f1e2c2", "#7fae6a"]],
  ["phoGa", "Chicken phở", "Chicken in a clear, golden broth", "Kanaphở", "Kanaa kirkkaassa, kullankeltaisessa liemessä", ["#f3d58a", "#c78a3e"]],
  ["chaGio", "Crispy spring rolls", "Pork, glass noodles, wood-ear and carrot", "Rapeat kevätkääryleet", "Porsasta, lasinuudelia, judaksenkorvaa ja porkkanaa", ["#d98b3a", "#7a3a1c"]],
  ["bunThitNuong", "Bún thịt nướng", "Lemongrass grilled pork over rice vermicelli", "Bún thịt nướng", "Sitruunaruoholla grillattua porsasta riisinuudelien päällä", ["#c9733a", "#6f9a4a"]],
  ["phoChay", "Vegan phở", "Tofu and shiitake in a vegetable broth", "Vegaaninen phở", "Tofua ja shiitakea kasvisliemessä", ["#e3d3a3", "#6f9a4a"]],
  ["phoXao", "Phở xào thập cẩm", "Flat rice noodles fried with beef, chicken and shrimp", "Phở xào thập cẩm", "Leveät riisinuudelit paistettuna naudan, kanan ja katkaravun kanssa", ["#b8732f", "#3a1c14"]],
  ["bunBo", "Bún bò Nam Bộ", "Lemongrass beef, peanuts and crispy shallots", "Bún bò Nam Bộ", "Sitruunaruohonautaa, maapähkinöitä ja rapeaa salottisipulia", ["#8a3b22", "#c9a06b"]],
  ["miXao", "Mì xào bò", "Fried egg noodles with garlic beef and greens", "Mì xào bò", "Paistetut munanuudelit valkosipulinaudalla ja vihanneksilla", ["#e0a44a", "#5b2f1f"]],
];

/* ---------------- Menu ---------------- */
// item: [en name, fi name, vi (Vietnamese name), en desc, fi desc, price(s), size "en | fi", tags]
// tags: VE vegan, ★ house special. Prices include 13,5 % VAT.
export const menu = {
  fi: { title: "Ruokalista | Saigon Deli, Oulu", desc: "Saigon Delin ruokalista: phở, paistetut nuudelit, riisinuudelikulhot, kesärullat ja setit. Hallituskatu 31, Oulu.", h1: "Ruokalista", catsLabel: "Ruokalistan osiot", tagline: "Phởta hitaasti haudutetussa naudanluuliemessä, paistettuja nuudeleita, riisinuudelikulhoja ja tuoreita kesärullia.", legendH: "Merkinnät", note: "Ruokalista voi vaihdella kausittain. Kysy henkilökunnalta allergeeneista ja gluteenittomista vaihtoehdoista tai soita meille.", vat: "Hinnat sisältävät 13,5 % alv:n." },
  en: { title: "Menu | Saigon Deli, Oulu", desc: "Saigon Deli menu: phở, stir-fried noodles, vermicelli bowls, summer rolls and sets. Hallituskatu 31, Oulu.", h1: "Menu", catsLabel: "Menu sections", tagline: "Phở in a slow-simmered beef bone broth, stir-fried noodles, vermicelli bowls and fresh summer rolls.", legendH: "Symbols", note: "The menu can change with the season. Ask the staff about allergens and gluten-free options, or call us.", vat: "Prices include 13,5 % VAT." },
  // Best sellers, by English menu name: get a "Best seller" label on the menu page
  bestSellers: ["Phở Set Special", "Mixed summer rolls", "House special phở", "Fried rice noodles, mixed", "Vermicelli bowl, grilled pork", "Vermicelli bowl, lemongrass beef"],
  bestLabel: ["Suosituin", "Best seller"],
  legend: { VE: ["Vegaaninen", "Vegan"], "★": ["Talon erikoinen, 15,90 €", "House special, 15,90 €"] },
  sections: [
    { id: "sets", fi: "Phở Set", en: "Phở Set", lead: { fi: "Lounaalla ja illalla, koko ateria yhteen hintaan.", en: "Lunch and dinner, one price for the whole meal." }, items: [
      ["Phở Set", "Phở Set", "", "2 summer rolls, 1 main dish and a glass of soft drink or soda.", "2 kesärullaa, 1 pääruoka ja lasillinen virvoitusjuomaa tai limsaa.", "18.50", "", []],
      ["Phở Set Special", "Phở Set Special", "", "2 summer rolls, 1 house special and a glass of soft drink or soda.", "2 kesärullaa, 1 talon erikoinen ja lasillinen virvoitusjuomaa tai limsaa.", "19.90", "", []],
      ["Vegan Set", "Vegan Set", "", "2 vegan summer rolls, 1 vegan main dish and a drink.", "2 vegaanista kesärullaa, 1 vegaaninen pääruoka ja juoma.", "18.50", "", ["VE"]],
    ]},
    { id: "starters", fi: "Alkuruoat", en: "Starters", items: [
      ["Shrimp & pork summer rolls", "Katkarapu-porsaskesärullat", "Gỏi Cuốn Tôm Thịt", "Fresh rolls with shrimp, pork, rice vermicelli and herbs.", "Tuoreet rullat: katkarapua, porsasta, riisinuudelia ja yrttejä.", "10.90", "3 pcs | 3 kpl", []],
      ["Grilled pork summer rolls", "Grillatut porsaskesärullat", "Gỏi Cuốn Thịt Nướng", "Lemongrass grilled pork, vermicelli, lettuce, herbs and peanut sauce.", "Sitruunaruoholla grillattua porsasta, riisinuudelia, salaattia, yrttejä ja maapähkinäkastiketta.", "10.90", "3 pcs | 3 kpl", []],
      ["Mixed summer rolls", "Sekalaiset kesärullat", "Gỏi Cuốn Mix", "One grilled pork, one shrimp and pork, one vegan.", "Yksi grillattu porsas-, yksi katkarapu-porsas- ja yksi vegaaninen rulla.", "10.90", "3 pcs | 3 kpl", []],
      ["Vegan summer rolls", "Vegaaniset kesärullat", "Gỏi Cuốn Chay", "Tofu, vermicelli and herbs.", "Tofua, riisinuudelia ja yrttejä.", "9.90", "4 pcs | 4 kpl", ["VE"]],
      ["Crispy spring rolls", "Rapeat kevätkääryleet", "Chả Giò", "Crispy spring rolls with pork, glass noodles, wood-ear mushroom and carrot.", "Rapeat kevätkääryleet: porsasta, lasinuudelia, judaksenkorvaa ja porkkanaa.", "9.90", "4 pcs | 4 kpl", []],
    ]},
    { id: "pho", fi: "Phở", en: "Phở", lead: { fi: "Arkilounas 13,90 € ma–pe 11.00–14.30: mikä tahansa phở tai bún juoman kanssa.", en: "Weekday lunch 13,90 € Mon–Fri 11:00–14:30: any phở or bún with a drink." }, items: [
      ["House special phở", "Talon erikoisphở", "Phở Đặc Biệt", "Rare beef, brisket, flank, tendon and beef meatballs.", "Raakaa naudanlihaa, rintaa, kylkeä, jännettä ja lihapullia.", "15.90", "", ["★"]],
      ["Rare beef & fatty brisket phở", "Raaka nauta ja rasvainen rinta ‑phở", "Phở Tái Gầu", "Rare beef and fatty brisket.", "Raakaa naudanlihaa ja rasvaista rintaa.", "15.90", "", ["★"]],
      ["Rare beef & flank phở", "Raaka nauta ja kylki ‑phở", "Phở Tái Nạm", "Rare beef and slow-cooked brisket.", "Raakaa naudanlihaa ja haudutettua rintaa.", "13.90", "", []],
      ["Rare beef phở", "Raaka nauta ‑phở", "Phở Tái", "Thin slices of rare beef, cooked by the hot broth.", "Ohuita raakoja naudanlihaviipaleita, jotka kypsyvät kuumassa liemessä.", "13.90", "", []],
      ["Beef meatball phở", "Lihapullaphở", "Phở Bò Viên", "Beef meatballs.", "Naudanlihapullia.", "13.90", "", []],
      ["Chicken phở", "Kanaphở", "Phở Gà", "Chicken.", "Kanaa.", "13.90", "", []],
      ["Shrimp phở", "Katkarapuphở", "Phở Tôm", "Shrimp.", "Katkarapuja.", "13.90", "", []],
      ["Vegan phở", "Vegaaninen phở", "Phở Chay", "Tofu and shiitake mushrooms.", "Tofua ja shiitake-sieniä.", "13.90", "", ["VE"]],
    ]},
    { id: "phoxao", fi: "Paistettu phở", en: "Stir-fried phở", items: [
      ["Fried rice noodles, mixed", "Paistetut riisinuudelit, sekoitus", "Phở Xào Thập Cẩm", "Wok-fried rice noodles with beef, chicken and shrimp.", "Wokissa paistettuja riisinuudeleita, nautaa, kanaa ja katkarapua.", "15.90", "", ["★"]],
      ["Fried rice noodles, beef", "Paistetut riisinuudelit, nauta", "Phở Xào Bò", "Beef fried with garlic.", "Valkosipulilla paistettua nautaa.", "13.90", "", []],
      ["Fried rice noodles, chicken", "Paistetut riisinuudelit, kana", "Phở Xào Gà", "Chicken fried with ginger.", "Inkiväärillä paistettua kanaa.", "13.90", "", []],
      ["Fried rice noodles, shrimp", "Paistetut riisinuudelit, katkarapu", "Phở Xào Tôm", "Shrimp fried with garlic.", "Valkosipulilla paistettuja katkarapuja.", "13.90", "", []],
      ["Fried rice noodles, vegan", "Paistetut riisinuudelit, vegaaninen", "Phở Xào Chay", "Tofu and shiitake mushrooms.", "Tofua ja shiitake-sieniä.", "13.90", "", ["VE"]],
    ]},
    { id: "mixao", fi: "Munanuudelit", en: "Egg noodles", lead: { fi: "Munanuudelit, sisältävät gluteenia.", en: "Egg noodles, contain gluten." }, items: [
      ["Fried egg noodles, mixed", "Paistetut munanuudelit, sekoitus", "Mì Xào Thập Cẩm", "Beef, chicken and shrimp.", "Nautaa, kanaa ja katkarapua.", "15.90", "", ["★"]],
      ["Fried egg noodles, beef", "Paistetut munanuudelit, nauta", "Mì Xào Bò", "Garlic beef and greens.", "Valkosipulinautaa ja vihanneksia.", "13.90", "", []],
      ["Fried egg noodles, chicken", "Paistetut munanuudelit, kana", "Mì Xào Gà", "Ginger chicken and greens.", "Inkiväärikanaa ja vihanneksia.", "13.90", "", []],
      ["Fried egg noodles, shrimp", "Paistetut munanuudelit, katkarapu", "Mì Xào Tôm", "Garlic shrimp and spring onion.", "Valkosipulikatkarapuja ja kevätsipulia.", "13.90", "", []],
      ["Fried egg noodles, vegetarian", "Paistetut munanuudelit, kasvis", "Mì Xào Chay", "Tofu, shiitake and greens.", "Tofua, shiitakea ja vihanneksia.", "13.90", "", []],
    ]},
    { id: "bun", fi: "Riisinuudelikulhot", en: "Vermicelli bowls", items: [
      ["Vermicelli bowl, grilled pork", "Riisinuudelikulho, grillattu porsas", "Bún Thịt Nướng", "Lemongrass grilled pork and chả giò over rice vermicelli, with herbs and nước mắm.", "Sitruunaruoholla grillattua porsasta ja chả giò -rullia riisinuudelien päällä, yrttejä ja nước mắm -kastiketta.", "13.90", "", []],
      ["Vermicelli bowl, lemongrass beef", "Riisinuudelikulho, sitruunaruohonauta", "Bún Bò Nam Bộ", "Lemongrass beef, peanuts, crispy shallots and herbs.", "Sitruunaruohonautaa, maapähkinöitä, rapeaa salottisipulia ja yrttejä.", "13.90", "", []],
      ["Vermicelli bowl, vegan", "Riisinuudelikulho, vegaaninen", "Bún Chay", "Tofu, herbs and soy sauce.", "Tofua, yrttejä ja soijakastiketta.", "13.90", "", ["VE"]],
    ]},
    { id: "drinks", fi: "Juomat", en: "Drinks", items: [
      ["Soft drinks", "Virvoitusjuomat", "", "Bottles and cans.", "Pullot ja tölkit.", "2.70", "", []],
    ]},
  ],
};

/* ---------------- Blog (written for this site: check with the restaurant) ---------------- */
export const blog = {
  fi: { title: "Blogi | Saigon Deli", desc: "Tarinoita Saigon Delin keittiöstä: phở-liemi, kesärullat ja miten phởta syödään.", h1: "Blogi", tagline: "Tarinoita keittiöstä ja vinkkejä vietnamilaiseen ruokaan." },
  en: { title: "Blog | Saigon Deli", desc: "Stories from Saigon Deli's kitchen: phở broth, summer rolls and how to eat phở.", h1: "Blog", tagline: "Stories from the kitchen and tips on Vietnamese food." },
  posts: [
    { slug: "pho-broth", date: "2026-11-20", mins: 3, colors: ["#e9b24f", "#8a3b22"],
      fi: { h: "Mistä hyvä phở-liemi syntyy", ex: "Naudanluut, paahdettu inkivääri ja tähtianis, ja paljon aikaa.", body: ["Phở on ennen kaikkea liemi. Meillä se tehdään naudanluista, jotka haudutetaan hitaasti, kunnes liemi on kirkas ja syvä.", "Inkivääri ja sipuli paahdetaan ennen kuin ne lisätään, ja tähtianis tuo lämpimän tuoksun.", "Liemi kaadetaan kuumana riisinuudelien ja lihan päälle juuri ennen tarjoilua, jolloin ohuet raa'at naudanlihaviipaleet kypsyvät kulhossa."] },
      en: { h: "What makes a good phở broth", ex: "Beef bones, charred ginger and star anise, and a lot of time.", body: ["Phở is the broth above all. Ours is made from beef bones simmered slowly until the broth is clear and deep.", "Ginger and onion are charred before they go in, and star anise gives the warm smell.", "The broth goes in hot over the rice noodles and meat just before serving, so thin slices of rare beef cook in the bowl."] } },
    { slug: "how-to-eat-pho", date: "2026-10-28", mins: 2, colors: ["#7fae6a", "#e3d3a3"],
      fi: { h: "Näin syöt phởn", ex: "Yrtit, lime ja chili tulevat sivussa. Näin ne kannattaa käyttää.", body: ["Maista liemi ensin sellaisenaan. Lisää sitten yrtit, purista limeä ja lisää chiliä oman makusi mukaan.", "Puikot toiseen käteen nuudeleille ja lusikka toiseen liemelle. Kulhon saa nostaa lähelle, se kuuluu asiaan."] },
      en: { h: "How to eat phở", ex: "Herbs, lime and chili come on the side. Here is how to use them.", body: ["Taste the broth on its own first. Then add the herbs, squeeze in lime and add chili to taste.", "Chopsticks in one hand for the noodles, a spoon in the other for the broth. Lifting the bowl closer is part of it."] } },
    { slug: "summer-rolls", date: "2026-09-30", mins: 2, colors: ["#f1e2c2", "#d98b3a"],
      fi: { h: "Gỏi cuốn vai chả giò?", ex: "Tuore kesärulla ja rapea kevätkäärylä: mikä ero niillä on?", body: ["Gỏi cuốn on tuore rulla: riisipaperiin käärittyä katkarapua, porsasta, riisinuudelia ja yrttejä.", "Chả giò on paistettu ja rapea, täytteenä porsasta, lasinuudelia, judaksenkorvaa ja porkkanaa. Kääri salaattiin ja dippaa kalakastikkeeseen."] },
      en: { h: "Gỏi cuốn or chả giò?", ex: "A fresh summer roll and a crispy spring roll: what is the difference?", body: ["Gỏi cuốn is a fresh roll: shrimp, pork, rice vermicelli and herbs in rice paper.", "Chả giò is fried and crispy, filled with pork, glass noodles, wood-ear mushroom and carrot. Wrap it in lettuce and dip it in fish sauce."] } },
  ],
};

/* ---------------- Reviews (SAMPLES from landing-pho: replace with real ones) ---------------- */
export const reviews = {
  fi: { title: "Arviot | Saigon Deli", desc: "Mitä vieraat sanovat Saigon Delistä.", h1: "Arviot", tagline: "Kiitos jokaisesta palautteesta. Kerro omasi Googlessa.", cta: "Kirjoita arvio Googleen", banner: "Alla olevat arviot ovat esimerkkejä, kunnes oikeat vieraiden arviot lisätään." },
  en: { title: "Reviews | Saigon Deli", desc: "What guests say about Saigon Deli.", h1: "Reviews", tagline: "Thank you for every word. Leave yours on Google.", cta: "Write a review on Google", banner: "The reviews below are samples until real guest reviews are added." },
  items: [
    { name: "Guest A.", stars: 5, en: "The broth is the real thing: deep, clear and fragrant.", fi: "Liemi on aitoa: syvä, kirkas ja tuoksuva." },
    { name: "Guest B.", stars: 5, en: "Fresh summer rolls and a friendly welcome. We came for lunch and stayed for coffee.", fi: "Tuoreet kesärullat ja ystävällinen vastaanotto. Tulimme lounaalle ja jäimme kahville." },
    { name: "Guest C.", stars: 5, en: "The weekly combo saves my lunch breaks. Delivery is always on time.", fi: "Viikkocombo pelastaa lounastaukoni. Kuljetus on aina ajallaan." },
    { name: "Guest D.", stars: 4, en: "Big bowls, fair prices and lots of fresh herbs. The bún thịt nướng is my favourite.", fi: "Isot kulhot, reilut hinnat ja paljon tuoreita yrttejä. Bún thịt nướng on suosikkini." },
    { name: "Guest E.", stars: 5, en: "Cosy place in the centre of Oulu. Vegan phở is excellent too.", fi: "Kodikas paikka Oulun keskustassa. Myös vegaaninen phở on erinomainen." },
  ],
};

/* ---------------- Videos (SAMPLES: set youtube to a video id) ---------------- */
export const videos = {
  fi: { title: "Videot | Saigon Deli", desc: "Videoita Saigon Delin keittiöstä.", h1: "Videot", tagline: "Katso, miten liemi tehdään ja kesärullat kääritään.", soon: "Video julkaistaan pian." },
  en: { title: "Videos | Saigon Deli", desc: "Videos from Saigon Deli's kitchen.", h1: "Videos", tagline: "See how the broth is made and the summer rolls are rolled.", soon: "This video is coming soon." },
  items: [
    { youtube: "", mins: "1:12", colors: ["#e9b24f", "#8a3b22"], en: "Making the phở broth", fi: "Phở-liemen teko" },
    { youtube: "", mins: "0:48", colors: ["#f1e2c2", "#7fae6a"], en: "Rolling gỏi cuốn", fi: "Gỏi cuốnin kääriminen" },
    { youtube: "", mins: "0:40", colors: ["#d98b3a", "#7a3a1c"], en: "Frying chả giò", fi: "Chả giòn paistaminen" },
    { youtube: "", mins: "0:55", colors: ["#b8732f", "#3a1c14"], en: "Phở xào in the wok", fi: "Phở xào wokissa" },
  ],
};

/* ---------------- Events (SAMPLES: check dates and prices with the restaurant) ---------------- */
export const events = {
  fi: { title: "Tapahtumat | Saigon Deli", desc: "Tapahtumat ja kurssit Saigon Delissä, Oulu.", h1: "Tapahtumat", tagline: "Juhlia ja kursseja. Paikkoja on rajoitetusti, varaa ajoissa.", upcoming: "Tulossa", past: "Menneet", reserve: "Varaa paikka", perPerson: "/ hlö", none: "Uusia tapahtumia julkaistaan pian." },
  en: { title: "Events | Saigon Deli", desc: "Events and classes at Saigon Deli, Oulu.", h1: "Events", tagline: "Celebrations and classes. Places are limited, book early.", upcoming: "Upcoming", past: "Past", reserve: "Reserve a place", perPerson: "/ person", none: "New events coming soon." },
  items: [
    { date: "2027-01-16", time: "13:00", price: "39", en: ["Summer roll class", "Roll your own gỏi cuốn with our kitchen team, then eat them. Max 10 people."], fi: ["Kesärullakurssi", "Kääri omat gỏi cuốnisi keittiötiimimme kanssa ja syö ne. Enintään 10 henkeä."] },
    { date: "2027-02-06", time: "17:00", price: "35", en: ["Tết, Lunar New Year", "A New Year dinner with festive dishes from Vietnam."], fi: ["Tết, kuun uusivuosi", "Uudenvuoden illallinen vietnamilaisilla juhla-annoksilla."] },
    { date: "2027-03-13", time: "17:00", price: "29", en: ["Phở night", "Three phở broths side by side, with the story of each."], fi: ["Phở-ilta", "Kolme phở-lientä rinnakkain ja jokaisen tarina."] },
    { date: "2026-11-14", time: "17:00", price: "29", en: ["Street food evening", "Small plates from the streets of Saigon."], fi: ["Katuruokailta", "Pieniä annoksia Saigonin kaduilta."] },
  ],
};

/* ---------------- Photos (from the Saigon Deli site, public/img/menu) ---------------- */
// menu item English name -> photo file name (without .jpg). Each has a -800 version too.
export const photos = {
  "House special phở": "pho-dac-biet", "Rare beef & flank phở": "pho-tai-nam", "Beef meatball phở": "pho-bo-vien",
  "Chicken phở": "pho-ga", "Shrimp phở": "pho-tom", "Vegan phở": "pho-chay",
  "Phở Set": "setpho", "Phở Set Special": "setphodacbiet", "Vegan Set": "setchay",
  "Shrimp & pork summer rolls": "goicuon", "Grilled pork summer rolls": "goicuonthitnuong", "Mixed summer rolls": "goicuonmix",
  "Vegan summer rolls": "goicuonchay", "Crispy spring rolls": "chagio",
  "Fried rice noodles, mixed": "phoxaodacbiet", "Fried rice noodles, beef": "phoxaobo", "Fried rice noodles, chicken": "phoxaoga",
  "Fried rice noodles, shrimp": "phoxaotom", "Fried rice noodles, vegan": "phoxaodauhu",
  "Fried egg noodles, mixed": "mixaothapcam", "Fried egg noodles, beef": "mixaobo", "Fried egg noodles, chicken": "mixaoga",
  "Fried egg noodles, shrimp": "mixaotom", "Fried egg noodles, vegetarian": "mixaochay",
  "Vermicelli bowl, grilled pork": "bunthitnuong", "Vermicelli bowl, lemongrass beef": "bunbonambo",
};
// other places on the site (weekly-menu dish photos live in home.*.signature: [vietnamese, translated line, photo or "" for placeholder])
export const pagePhotos = {
  intro: ["pho-dac-biet", "mixaothapcam", "setpho"], story: "bunthitnuong",
  tour: { phoBo: "pho-dac-biet", goiCuon: "goicuon", phoGa: "pho-ga", chaGio: "chagio", bunThitNuong: "bunthitnuong", phoChay: "pho-chay", phoXao: "phoxaodacbiet", bunBo: "bunbonambo", miXao: "mixaobo" },
  blog: { "pho-broth": "pho-tai-nam", "how-to-eat-pho": "pho-ga", "summer-rolls": "goicuonmix" },
  videos: ["pho-dac-biet", "goicuon", "chagio", "phoxaobo"],
};

// Offers page (from landing-pho/offers.html). Prices are strings shown as-is.
export const offers = {
  fi: {
    title: "Tarjoukset | Saigon Deli, Oulu", desc: "Saigon Delin tarjoukset: avajaisviikonloppu, −20 % viikko, arkilounas ja Happy Day tiistaisin. Hallituskatu 31, Oulu.",
    h1: "Tarjoukset", tagline: "Hinnat sisältävät 13,5 % alv:n. Tarjouksia ei voi yhdistää, ellei toisin mainita. Pullo- ja tölkkijuomat (2,70 €) eivät kuulu tarjouksiin.",
    thisWeek: "Tällä viikolla", nextWeek: "Ensi viikolla", everyWeek: "Joka viikko",
    opening: { when: "Avajaisviikonloppu, perjantaista sunnuntaihin", h: "Kaikki pääruoat", price: "9,90 €", items: [["Kaikki pääruoat, myös talon erikoiset", "13,90–15,90 €", "9,90 €"], ["Katkarapu-porsasrullat, grillatut porsasrullat", "10,90 €", "7,90 €"], ["Vegaaniset rullat, chả giò", "9,90 €", "6,90 €"]] },
    week2: { when: "Avajaisia seuraava viikko", h: "−20 % koko viikon", items: [["Tavalliset annokset", "13,90 €", "11,10 €"], ["Talon erikoiset", "15,90 €", "12,70 €"]] },
    weekly: [{ when: "ma–pe 11.00–14.30", h: "Lounas", p: "Mikä tahansa phở tai bún ja ravintolassa laskettu virvoitusjuoma tai limsa kaupan päälle." }, { when: "Joka tiistai", h: "Happy Day", p: "Kesärulla kaupan päälle jokaiseen tilaukseen, lounaalla ja illalla." }],
  },
  en: {
    title: "Offers | Saigon Deli, Oulu", desc: "Saigon Deli offers: opening weekend, 20 % off week, weekday lunch and Happy Day on Tuesdays. Hallituskatu 31, Oulu.",
    h1: "Offers", tagline: "Prices include 13,5 % VAT. Offers can't be combined unless it says so. Bottled and canned drinks (2,70 €) are not part of any offer.",
    thisWeek: "This week", nextWeek: "Next week", everyWeek: "Every week",
    opening: { when: "Opening weekend, Friday to Sunday", h: "All mains", price: "9,90 €", items: [["Every main dish, house specials included", "13,90–15,90 €", "9,90 €"], ["Shrimp and pork rolls, grilled pork rolls", "10,90 €", "7,90 €"], ["Vegan rolls, chả giò", "9,90 €", "6,90 €"]] },
    week2: { when: "The week after opening", h: "20 % off all week", items: [["Regular dishes", "13,90 €", "11,10 €"], ["House specials", "15,90 €", "12,70 €"]] },
    weekly: [{ when: "Mon–Fri, 11:00–14:30", h: "Lunch", p: "Any phở or bún with a free soft drink or soda poured at the restaurant." }, { when: "Every Tuesday", h: "Happy Day", p: "A free summer roll with every order, lunch and dinner." }],
  },
};

// Gift card page (from landing-pho/giftcard.html). Cards are sold at the counter; picking an amount only previews it.
export const gift = {
  amounts: [20, 50, 70, 100, 150], start: 150, min: 10, max: 500,
  fi: {
    title: "Lahjakortti | Saigon Deli, Oulu", desc: "Saigon Delin lahjakortit 20, 50, 70, 100 ja 150 euron arvoisina, kaikkeen ruokalistalla. Hallituskatu 31, Oulu.",
    h1: "Lahjakortti", amounts: "Valitse arvo", other: "Muu summa", customLabel: "Oma summa (10–500 €)", customErr: "Anna summa väliltä 10–500 €",
    p: "Käytä itse tai anna lahjaksi. Kortilla voi maksaa mitä tahansa ruokalistalta, myös alkuruoat ja juomat, ja saldo vähenee joka maksulla.",
    valid: "Voimassa", validV: "12 kuukautta", buy: "Myynnissä kassalla noin kuukausi avajaisten jälkeen.",
  },
  en: {
    title: "Gift card | Saigon Deli, Oulu", desc: "Saigon Deli gift cards for 20, 50, 70, 100 and 150 euros, for anything on the menu. Hallituskatu 31, Oulu.",
    h1: "Gift card", amounts: "Choose the amount", other: "Other amount", customLabel: "Your amount (10–500 €)", customErr: "Enter an amount from 10 to 500 €",
    p: "Use it yourself or give it away. It pays for anything on the menu, starters and drinks included, and the balance goes down each time you pay.",
    valid: "Valid", validV: "12 months", buy: "Buy it at the counter, from about one month after opening.",
  },
};

// Gallery page: dishes by their English menu name; name, Vietnamese name and price come from the menu.
export const gallery = {
  items: ["House special phở", "Shrimp & pork summer rolls", "Vermicelli bowl, grilled pork", "Crispy spring rolls", "Fried rice noodles, mixed", "Vermicelli bowl, lemongrass beef", "Chicken phở", "Fried egg noodles, shrimp", "Vegan phở", "Phở Set"],
  fi: { title: "Galleria | Saigon Deli, Oulu", desc: "Kuvia ruoista, Saigon Deli, Hallituskatu 31, Oulu.", h1: "Galleria", tagline: "Annoksia ruokalistaltamme. Napauta kuvaa nähdäksesi sen isompana.", close: "Sulje", prev: "Edellinen", next: "Seuraava", toMenu: "Koko ruokalista" },
  en: { title: "Gallery | Saigon Deli, Oulu", desc: "Photos of the food at Saigon Deli, Hallituskatu 31, Oulu.", h1: "Gallery", tagline: "Dishes from our menu. Tap a photo to see it larger.", close: "Close", prev: "Previous", next: "Next", toMenu: "See the full menu" },
};

// Offer banner at the top of every page (except Offers). Set to null when no offer is running.
// id: change it for a new offer so the banner shows again to people who closed the old one.
// until: last day as "YYYY-MM-DD" (Helsinki), or "" for no end date.
export const promo = {
  id: "opening-2026", until: "",
  fi: { text: "Avajaistarjous pe–su: kaikki pääruoat 9,90&nbsp;€", link: "Kaikki tarjoukset", close: "Sulje tarjousbanneri" },
  en: { text: "Opening offer, Fri–Sun: all mains 9,90&nbsp;€", link: "All offers", close: "Close the offer banner" },
};
