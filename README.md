# Saigon Deli: restaurant website (noir version)

A static restaurant site with the same page structure as a typical Finnish restaurant site:
home, menu, blog, reviews, videos and events, in Finnish (default, at `/`) and English (at `/en/`).

Saigon Deli, Hallituskatu 31 L 4, Oulu. Menu, prices, opening hours, lunch and combo come from
the landing-pho site. **Still placeholders:** phone, email, social links, reviews, videos,
events and the blog posts. Replace or check them before going live.

## Editing content: /admin
Open `https://saigon-deli-2.ddkhoa97.workers.dev/admin`, change texts, prices, dishes, photos, opening hours,
the offer banner or the weekly lunch menu, then press **Publish**. The site shows it within about a minute.
- **No login**: anyone who opens /admin can publish (the owner's choice). The Worker checks everything it
  receives (`worker/validate.mjs`: same structure as `src/content.json`, no HTML, safe links and image names).
- Published content is kept in Cloudflare KV (`CONTENT`), with the last 30 versions: tab **Phiên bản cũ**
  opens an older one (or the original from the repo), then Publish puts it back.
- Photos uploaded in /admin are stored in KV too and served from `/media/…`.
- `src/content.json` in the repo is the original content: used until the first publish, and by `npm run build`.
  Content published in /admin is **not** written back to the repo.

## Run
```
npm run build     # writes the static site to dist/ (from src/content.json)
npm run dev       # build + the Worker locally (http://localhost:8787, /admin with a local KV)
npm run deploy    # build + deploy to Cloudflare (Worker "saigon-deli-2", see wrangler.jsonc)
```
Node 18+ needed. No dependencies (wrangler runs through npx).

## Where things are
| What | File |
|---|---|
| All text, both languages: menu, prices, blog posts, events, reviews, videos (original) | `src/content.json` |
| Name, address, phone, email, social links, opening hours | `site` in `src/content.json` (or /admin) |
| Page templates (used by the build and the Worker) | `src/render.mjs` |
| Worker: pages, /admin API, uploaded images | `worker/index.mjs`, checks in `worker/validate.mjs` |
| The editor | `admin/` (served at /admin) |
| Look (colours, fonts, layout) | `public/styles.css` (tokens in `:root`) |
| Open-now status, mobile menu, menu scroll highlight, video player, past events, booking email | `public/script.js` |

## Before going live
- [ ] Real name, address (`site.address` and `site.mapsQuery`), phone, email, social links
- [ ] Opening hours (`site.hours`, also `footerOpen` text in `ui`)
- [ ] Menu prices and the L / G / VEG / VE marks: checked by the kitchen
- [x] Dish photos: `public/img/menu/` (from the live Saigon Deli site). Each dish has its own `photo` (a file name from `public/img/menu`, or an upload); set them in /admin. Missing photos: Phở Tái Gầu, Phở Tái, Bún Chay, soft drinks
- [ ] Reviews: replace the samples with real guest reviews, then remove the banner and the "Sample review" label
- [ ] Videos: set each `youtube` id; empty ids show "coming soon"
- [ ] Booking: the form opens the guest's email app. Swap in an online booking link if you use one

## Notes
- Events move themselves to "Past" after their date (in the browser), so the list never goes stale.
- Open-now uses Helsinki time.
- Every page is checked at desktop (1440px) and phone (390px) widths.
