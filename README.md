# منخت | Menkhet

**🔗 Live site: https://ma7moud-3adel.github.io/menkhet/**

Menkhet is an Egyptian hand-embroidery brand. The name is the ancient Egyptian word for linen, the cloth it all starts from.
Every piece is sewn by hand, once, for the person who ordered it: letter hoops, embroidered clothes, gifts and pictures
made from the customer's own idea. Follow the work on TikTok: [@menkhet](https://www.tiktok.com/@menkhet).

This repository holds the brand's website. It is in Egyptian Arabic, right to left, and built for phones first.

## Features

- **Gallery of real work:** every piece was made and photographed, with its story, price and zoomable photos.
- **Ideas to order from:** sliders of ideas by type, from beanies to polaroid hoops, each one a tap away from the order form.
- **Orders on WhatsApp:** the cart or the order form becomes one ready-written message. There is no account and no checkout.
- **Reviews with permission:** only real customer messages, published after the customer agrees.
- **Fast and accessible:** static pages, small WebP photos, keyboard and screen reader support, calm motion.
- **Easy to find and share:** structured data, a sitemap, and a share image for every piece.

## Pages

| Page | What it does |
|---|---|
| [`/`](https://ma7moud-3adel.github.io/menkhet/) | Hero, highlighted piece, categories, a slider of real pieces, reviews |
| [`/gallery`](https://ma7moud-3adel.github.io/menkhet/gallery/) | Every real piece, filtered by category |
| `/product/…` | Photos with zoom, story, price, order buttons |
| [`/custom`](https://ma7moud-3adel.github.io/menkhet/custom/) | Ideas grouped by type, and the order form |
| [`/reviews`](https://ma7moud-3adel.github.io/menkhet/reviews/) | Customer messages |
| [`/about`](https://ma7moud-3adel.github.io/menkhet/about/) | The story of the name, and how an order works |

## Run it

Needs Node 22 or newer.

```bash
npm ci
npm run dev        # http://localhost:3000/menkhet
```

| Command | What it does |
|---|---|
| `npm run build` | Writes the static site to `out/` |
| `npm run preview` | Serves `out/` at http://localhost:4173/menkhet/ |
| `npm run lint` and `npm run typecheck` | Checks the code |
| `npm run test:e2e` | Runs the browser tests. Needs a build, and once `npx playwright install chromium` |

## Content

Everything the site says lives in `src/data`:

| File | Content |
|---|---|
| `catalog.json` | Categories and pieces. `"visible": false` hides a piece. A piece without a photo never shows |
| `ideas.json` | Ideas on `/custom` |
| `reviews.json` | Reviews. Only entries with text and `"published": true` appear |
| `site.json` | WhatsApp number, links, home page text, highlighted piece, New Year look |
| `image-sizes.json` | The widths of each product photo |

To add an idea, put a square WebP of about 720 × 720 in `public/images/custom/`, then add an entry with its file name to a
group in `ideas.json`.

## Publishing

Every push to `main` builds the site and publishes it to GitHub Pages through `.github/workflows/deploy.yml`. Share images
and icons are made from the content before each build. In the repository, **Settings → Pages → Source** must be set to
**GitHub Actions** once.

## Built with

Next.js (static export), TypeScript, Tailwind CSS, Framer Motion and Playwright.

The photos, logo and brand name belong to Menkhet.
