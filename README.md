# Saigon Deli: restaurant website (noir version)

A static restaurant site with the same page structure as a typical Finnish restaurant site:
home, menu, blog, reviews, videos and events, in Finnish (default, at `/`) and English (at `/en/`).

Saigon Deli, Hallituskatu 31 L 4, Oulu. Menu, prices, opening hours, lunch and combo come from
the landing-pho site. **Still placeholders:** phone, email, social links, reviews, videos,
events and the blog posts. Replace or check them before going live.

## Run
```
npm run build     # writes the site to dist/
npm run preview   # build + serve dist/ on http://localhost:8080
npm run deploy    # build + deploy to Cloudflare (Worker "saigon-deli-2", see wrangler.jsonc)
```
Node 18+ needed. No dependencies.

## Where things are
| What | File |
|---|---|
| All text, both languages: menu, prices, blog posts, events, reviews, videos | `src/content.mjs` |
| Name, address, phone, email, social links, opening hours | `site` at the top of `src/content.mjs` |
| Page templates | `build.mjs` |
| Look (colours, fonts, layout) | `public/styles.css` (tokens in `:root`) |
| Open-now status, mobile menu, menu scroll highlight, video player, past events, booking email | `public/script.js` |

## Before going live
- [ ] Real name, address (`site.address` and `site.mapsQuery`), phone, email, social links
- [ ] Opening hours (`site.hours`, also `footerOpen` text in `ui`)
- [ ] Menu prices and the L / G / VEG / VE marks: checked by the kitchen
- [x] Dish photos: `public/img/menu/` (from the live Saigon Deli site). Which photo goes where: `photos` and `pagePhotos` at the end of `src/content.mjs`. Missing photos: Phở Tái Gầu, Phở Tái, Bún Chay, soft drinks
- [ ] Reviews: replace the samples with real guest reviews, then remove the banner and the "Sample review" label
- [ ] Videos: set each `youtube` id; empty ids show "coming soon"
- [ ] Booking: the form opens the guest's email app. Swap in an online booking link if you use one

## Notes
- Events move themselves to "Past" after their date (in the browser), so the list never goes stale.
- Open-now uses Helsinki time.
- Every page is checked at desktop (1440px) and phone (390px) widths.
