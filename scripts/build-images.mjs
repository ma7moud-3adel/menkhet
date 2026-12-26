// Cuts the real product photos out of assets-source/menkhet_website_photos.pdf and
// writes web-ready files to public/images. Run with: npm run images
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const PDF = "assets-source/menkhet_website_photos.pdf";
const LOGO = "assets-source/logo.png";
const PRODUCTS = "public/images/products";
const BRAND = "public/images/brand";
const OG = "public/images/og";

// Boxes are [left, top, right, bottom] in page pixels. `inset` removes the page's rounded corners.
// The handkerchief and Christmas hoop crops leave out the couple's names and the customer's
// family photo. Swap in the full photos only after the customers agree.
const INSET = 13;
const SHOTS = [
  ["letter-a-hoop-1", 2, [234, 230, 1006, 1470]],
  ["letter-m-hoop-1", 3, [154, 230, 1085, 1470]],
  ["letter-h-hoop-1", 4, [154, 230, 1085, 1470]],
  ["white-shirt-1", 5, [155, 230, 1085, 1470]],
  ["denim-jacket-1", 6, [630, 490, 1170, 1209]],
  ["denim-jacket-2", 6, [70, 490, 609, 1209]],
  ["charity-sweatshirt-1", 7, [154, 230, 1085, 1470]],
  ["daisy-jeans-1", 8, [213, 230, 1025, 1470]],
  ["grey-pullover-1", 9, [154, 230, 1085, 1470]],
  ["tulip-lace-jeans-1", 10, [154, 230, 1085, 1470]],
  ["red-bandana-1", 11, [70, 491, 609, 1209]],
  ["red-bandana-2", 11, [631, 491, 1170, 1209]],
  ["wedding-handkerchief-1", 12, [70, 826, 609, 1209]],
  ["wedding-handkerchief-2", 12, [120, 565, 570, 752]],
  ["virgin-mary-hoop-1", 13, [154, 230, 1085, 1470]],
  ["christmas-hoop-1", 14, [215, 861, 760, 1470]],
  ["itachi-hoop-1", 16, [631, 491, 1170, 1209]],
  ["itachi-hoop-2", 16, [70, 491, 609, 1209]],
  ["lotus-hoop-1", 17, [70, 491, 609, 1209]],
  ["lotus-hoop-2", 17, [631, 491, 1170, 1209]],
];

/** The PDF stores each page as one JPEG, in page order. */
function pagesFrom(pdf) {
  const text = pdf.toString("latin1");
  const pages = [];
  const header = /\/Subtype \/Image[^>]*?\/Length (\d+)\s*>>\s*stream\r?\n/g;
  for (let m; (m = header.exec(text)); ) {
    const start = m.index + m[0].length;
    pages.push(pdf.subarray(start, start + Number(m[1])));
  }
  return pages;
}

const circle = (size) =>
  Buffer.from(`<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}"/></svg>`);

async function disc(input, cx, cy, r, size) {
  const square = await sharp(input)
    .extract({ left: cx - r, top: cy - r, width: r * 2, height: r * 2 })
    .resize(size, size, { kernel: "lanczos3" })
    .toBuffer();
  return sharp(square)
    .ensureAlpha()
    .composite([{ input: circle(size), blend: "dest-in" }])
    .png()
    .toBuffer();
}

async function shareCard(photo, emblem, out) {
  const stitches = Buffer.from(
    `<svg width="1200" height="630"><rect x="24" y="24" width="1152" height="582" rx="10" fill="none" stroke="#9C6F4B" stroke-width="4" stroke-dasharray="20 11" stroke-linecap="round"/></svg>`,
  );
  const right = await sharp(photo).resize(560, 534, { fit: "cover" }).toBuffer();
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#F7F1E8" } })
    .composite([
      { input: right, left: 592, top: 48 },
      { input: await sharp(emblem).resize(340, 340).toBuffer(), left: 150, top: 145 },
      { input: stitches, left: 0, top: 0 },
    ])
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(out);
}

await Promise.all([PRODUCTS, BRAND, OG].map((d) => mkdir(d, { recursive: true })));
const pages = pagesFrom(await readFile(PDF));
if (pages.length !== 17) throw new Error(`Expected 17 pages in the photo PDF, found ${pages.length}`);

const emblem = await disc(LOGO, 627, 437, 344, 512);
await sharp(emblem).webp({ quality: 82 }).toFile(`${BRAND}/logo.webp`);
await sharp(emblem).resize(160).webp({ quality: 82 }).toFile(`${BRAND}/logo-small.webp`);
await sharp(emblem).resize(180, 180).flatten({ background: "#F7F1E8" }).png().toFile("src/app/apple-icon.png");
await sharp(emblem).resize(96, 96).png().toFile("src/app/icon.png");
await sharp(emblem).resize(512, 512).png({ palette: true }).toFile(`${BRAND}/logo-512.png`);

const sizes = {};
for (const [name, page, [l, t, r, b]] of SHOTS) {
  const cropped = await sharp(pages[page - 1])
    .extract({ left: l + INSET, top: t + INSET, width: r - l - INSET * 2, height: b - t - INSET * 2 })
    .sharpen({ sigma: 0.6 })
    .toBuffer({ resolveWithObject: true });
  const { width, height } = cropped.info;
  const widths = [480, 720].filter((w) => w < width - 60).concat(width);
  // 720 is what phones load first, on dense screens that hide compression, so it is squeezed harder.
  for (const w of widths) await sharp(cropped.data).resize(w).webp({ quality: w === 720 ? 68 : 78, effort: 6 }).toFile(`${PRODUCTS}/${name}-${w}.webp`);
  sizes[name] = { width, height, widths };
  if (name.endsWith("-1")) await shareCard(cropped.data, emblem, `${OG}/${name.slice(0, -2)}.jpg`);
}

// Hero: the linen inside the lotus hoop, framed on the site by the stitched ring.
const lotus = await disc(pages[16], 335, 888, 262, 760);
await sharp(lotus).sharpen({ sigma: 0.8 }).webp({ quality: 78, effort: 6 }).toFile(`${BRAND}/hero-lotus-760.webp`);
await sharp(lotus).resize(480).webp({ quality: 78, effort: 6 }).toFile(`${BRAND}/hero-lotus-480.webp`);
await shareCard(await sharp(pages[16]).extract({ left: 84, top: 600, width: 510, height: 560 }).toBuffer(), emblem, `${OG}/default.jpg`);

// Linen weave tile for the beige bands.
const T = 96;
const weave = Buffer.alloc(T * T * 4);
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
for (let y = 0; y < T; y++)
  for (let x = 0; x < T; x++) {
    const over = (Math.floor(x / 2) + Math.floor(y / 2)) % 2 === 0;
    const i = (y * T + x) * 4;
    weave.set([125, 86, 56], i);
    weave[i + 3] = Math.round((over ? 6 : 0) + rand() * 3);
  }
await sharp(weave, { raw: { width: T, height: T, channels: 4 } }).png({ compressionLevel: 9 }).toFile(`${BRAND}/linen.png`);

await writeFile("src/data/image-sizes.json", JSON.stringify(sizes, null, 2) + "\n");
console.log(sizes);
