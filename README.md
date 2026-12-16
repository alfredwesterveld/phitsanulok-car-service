# Phitsanulok Car Service — website

Bilingual (English + Thai) marketing website for a private car service in **Phitsanulok, Thailand**: private transfers, Phitsanulok Airport (PHS) pickups and day trips to Sukhothai, Phichit, Uttaradit, Kamphaeng Phet and Phetchabun. Includes a language selector in the header (ไทย / EN) with `hreflang` alternates.

Built with **Astro 7**, **Tailwind CSS 4**, **TypeScript** and deployed to **Cloudflare Workers Static Assets** with the `cf` CLI.

- Production URL: https://phitsanulok-car-service.alfredwesterveld.workers.dev
- Cloudflare Worker: `phitsanulok-car-service`

## ⚠️ Placeholder details to replace

These are deliberately obvious placeholders — update them before sharing the site with customers:

| Item | Current placeholder | Where |
|---|---|---|
| Business name | `Phitsanulok Car Service` | `src/data/site.ts` (`site.name`) |
| Phone | `+66 00 000 0000` / `tel:+66000000000` | `src/data/site.ts` (`site.phone`) |
| LINE ID | `@your-line-id` | `src/data/site.ts` (`site.line.display`) |
| Email | `hello@example.com` | `src/data/site.ts` (`site.email`) |
| Domain / canonical URL | `https://phitsanulok-car-service.alfredwesterveld.workers.dev` | `src/data/site.ts`, `site.config.json`, `astro.config.mjs`, `public/robots.txt` |

Also still needed from the friend (see chat checklist):

- Real photos of the car (exterior + interior) and driver, to replace the stock/illustrative photography
- Whether to add fixed prices, opening hours, languages spoken, Facebook/WhatsApp links, a driver name and a real street address
- Confirm the sedan's passenger and luggage capacity (the site currently says this is confirmed on enquiry)
- Optional: a custom domain

After editing `site.ts`, run `node scripts/make-og.mjs src/assets/images/hero-sukhothai.jpg` to regenerate the social share image, then `bun run verify:site && bun run deploy`.

## Pages

English (`/`):

- `/` — home (hero, features, welcome, services, destinations, how it works, CTA)
- `/services/` — airport transfers, city & hotel rides, day trips, custom trips, pricing explainer
- `/airport-transfer/` — Phitsanulok Airport (PHS) transfers, booking steps, what to send
- `/destinations/` — Phitsanulok, Sukhothai, Phichit, Uttaradit, Kamphaeng Phet, Phetchabun
- `/about/` — local driver story, car/service details, FAQ
- `/contact/` — phone, LINE, email, booking checklist
- `404` — custom not-found page

Thai (`/th/` — same six pages, fully translated):

- `/th/`, `/th/services/`, `/th/airport-transfer/`, `/th/destinations/`, `/th/about/`, `/th/contact/`

The header language selector links each page to its counterpart in the other language; every page emits `hreflang="en"`, `hreflang="th"` and `x-default` alternates.

## Content rules

- No invented facts: no prices, opening hours, reviews, guarantees, licences or legal claims are stated.
- Prices are described as quoted per trip and agreed before booking.
- Contact channels are LINE, phone and email only — there is no contact form, cookie banner, analytics or third-party request.
- "Phitsanulok Airport (PHS)" is the only airport named; long-distance routes (e.g. Bangkok) are not advertised.
- English pages use `lang="en"`; Thai pages use `lang="th"` including `og:locale` and JSON-LD `inLanguage`.
- Thai copy lives in `src/data/th.ts` (services, destinations, checklist, FAQ) and `src/i18n/ui.ts` (interface strings); Thai pages are under `src/pages/th/`.
- Thai typography uses **Kanit** (display) and **Noto Sans Thai Variable** (body) via Fontsource, loaded with unicode-range subsets so English pages don't download Thai glyphs.

## Stack

| Part | Choice |
|---|---|
| Framework | Astro 7 (static output) |
| Styling | Tailwind CSS 4 via `@tailwindcss/vite` |
| Icons | `astro-icon` + Lucide (build-time inline SVG) |
| Fonts | Fontsource: Barlow Condensed 600/700/800 + 800 italic, Inter Variable, Kanit (Thai display), Noto Sans Thai Variable |
| Images | `astro:assets` → responsive WebP |
| Package manager | Bun 1.4.x |
| Hosting | Cloudflare Workers Static Assets via `cf` CLI 1.1 |
| Tests | Playwright (screenshots + interactions), Node audit scripts |

## Requirements

- **Node.js ≥ 22.23.4** (tested with Node 26.15.0; on this VM: `export PATH=/tmp/opencode/node26/bin:$PATH`)
- **Bun 1.4.x**
- Optional for screenshots/tests: Playwright Chromium

## Local development

```bash
bun install
bun run dev              # Astro dev server on http://localhost:4321
bun run check            # astro check (types/templates)
bun run build            # production build to dist/
bun run preview          # preview the build
bun run sync:routes      # regenerate route list from src/pages
bun run verify:site      # check + build + wrangler dev audit + interactions + screenshots
bun run deploy           # build + cf deploy ./dist
bun run deploy:dry-run   # build + cf dry-run
```

Test a deployed URL:

```bash
BASE_URL=https://phitsanulok-car-service.alfredwesterveld.workers.dev bun run verify:site
```

## Structure

- `src/data/site.ts` — business data, navigation, services, destinations, booking checklist, FAQ (edit first)
- `src/pages/` — one `.astro` file per route
- `src/components/` — Header, Footer, Logo, PageHero, CtaBand, PdfChecklist
- `src/layouts/BaseLayout.astro` — head/meta/JSON-LD/fonts/scripts
- `src/styles/global.css` — Tailwind theme, component classes, reveal animation (brand teal `#0e6a63`)
- `src/assets/images/` — local images imported through `astro:assets`
- `public/_headers` — strict CSP + security headers + caching; no inline scripts/styles
- `public/_redirects` — 301 redirects
- `site.config.json` — name/url/routes used by the audit scripts
- `cloudflare.config.ts` — Worker name + 404-page handling for `cf deploy`
- `docs/DEPLOYMENT.md` — Cloudflare deploy, custom domain, WAF/TLS checklist

## Image credits

Photography is stored locally and optimised to WebP at build time — no hotlinks. Replace with the friend's own photos whenever available.

| File | Title / author | Licence | Source |
|---|---|---|---|
| `hero-sukhothai.jpg` | “Sukhothai Historical Park Wat Mahathat 01” by Ninaras | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/w/index.php?curid=58734119) |
| `sukhothai-wat.jpg` | “4Y1A0582 Sukhothai” by Ninara | CC BY 2.0 | [Flickr](https://www.flickr.com/photos/37583176@N00/34409498401) |
| `sukhothai-buddha.jpg` | “4Y1A0479 Sukhothai, Thailand” by Ninara | CC BY 2.0 | [Flickr](https://www.flickr.com/photos/37583176@N00/33672077844) |
| `sukhothai-sunset.jpg` | “Wat Mahathat at sunset (Sukhothai, Thailand 2014)” by paularps | CC BY 2.0 | [Flickr](https://www.flickr.com/photos/21160385@N02/16253147652) |
| `sukhothai-market.jpg` | “Sukhothai market street at sunset (Thailand 2014)” by paularps | CC BY 2.0 | [Flickr](https://www.flickr.com/photos/21160385@N02/16253149182) |
| `phitsanulok-buddha.jpg` | “Bronze Buddha - Phitsanulok, Thailand - 13th Century” by Adam Jones, Ph.D. | CC BY 2.0 | [Flickr](https://www.flickr.com/photos/41000732@N04/40932299113) |
| `airport-terminal.jpg` | “Airport Terminal” by Matt Moloney | CC0 1.0 | [StockSnap](https://stocksnap.io/photo/airport-terminal-4LNIPV0W8H) |
| `luggage.jpg` | “Traveler luggage” (Rawpixel) | CC0 1.0 | [Rawpixel](https://www.rawpixel.com/image/5921375/photo-image-public-domain-person-red) |
| `temple-offerings.jpg` | “Thailand Temple” (Rawpixel) | CC0 1.0 | [Rawpixel](https://www.rawpixel.com/image/5969139/thailand-temple) |
| `thai-road.jpg` | “Roads in Thailand” by antonwhoa | CC BY 2.0 | [Flickr](https://www.flickr.com/photos/44652224@N04/8154731998) |
| `road-trip.jpg` | “My roads @ bike trip Thailand-Malaysia-Thailand” by Phuketian.S | CC BY 2.0 | [Flickr](https://www.flickr.com/photos/124790945@N06/34118114182) |

## Verification

`bun run verify:site` syncs routes, runs `astro check`, builds, starts local `wrangler dev`, and runs:

- `scripts/check-site.mjs` — routes, links, redirects, headers, no inline scripts/styles
- `scripts/check-interactions.mjs` — desktop/mobile nav, skip link, sticky header, reveals, reduced motion, no-JS
- `scripts/screenshots.mjs` — full-page screenshots at 390/768/1440 + overflow/console/image audit

## Deploy

```bash
cf auth login            # or CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID
bun run deploy
```

GitHub Actions: `docs/deploy-workflow.yml` runs audit, check, build and `bunx cf deploy ./dist` on push to `main` when `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` secrets are set. See `docs/DEPLOYMENT.md`.
