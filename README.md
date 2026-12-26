# منخت | Menkhet

**🔗 Live preview: https://ma7moud-3adel.github.io/menkhet/**

Website for Menkhet, an Egyptian hand-embroidery brand ([@menkhet](https://www.tiktok.com/@menkhet) on TikTok).
Customers browse real pieces, pick an idea or describe their own, and send the order on WhatsApp. The site is in
Egyptian Arabic, right to left, and built for phones first.

## Pages

| Page | What it does |
|---|---|
| `/` | Hero, highlighted piece, categories, a slider of real pieces, reviews |
| `/gallery` | Every real piece, filtered by category |
| `/product/…` | Photos with zoom, story, price, order buttons |
| `/custom` | Ideas grouped by type, each one a tap away from the order form |
| `/reviews` | Customer messages, published with their permission |
| `/about` | The story of the name, and how an order works |

A cart is kept on the visitor's device and is sent as one WhatsApp message.

## Run it

Needs Node 22 or newer.

```bash
npm ci
npm run dev        # http://localhost:3000/menkhet
```

```bash
npm run build      # static files in out/
npm run preview    # http://localhost:4173/menkhet/
npm run lint && npm run typecheck
npm run test:e2e   # needs a build first, and once: npx playwright install chromium
```

## Change the content

Everything lives in `src/data`:

| File | Content |
|---|---|
| `catalog.json` | Categories and pieces. `"visible": false` hides a piece. A piece without a photo never shows |
| `ideas.json` | Ideas on `/custom` |
| `reviews.json` | Reviews. Only entries with text and `"published": true` appear |
| `site.json` | WhatsApp number, links, home page text, highlighted piece |

**Add an idea:** put a square WebP of about 720 × 720 in `public/images/custom/`, then add an entry with its file name to a
group in `ideas.json`. To swap a picture, replace the file and keep its name.

## Publishing

Every push to `main` builds the site and publishes it to GitHub Pages through `.github/workflows/deploy.yml`.
In the repository, **Settings → Pages → Source** must be set to **GitHub Actions** once.

Built with Next.js (static export), TypeScript, Tailwind CSS and Framer Motion.
