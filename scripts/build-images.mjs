// Prepares the real product photos in assets-source (most sit in one PDF) and
// writes web-ready files to public/images. Run with: npm run images
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const PDF = "assets-source/menkhet_website_photos.pdf";
const LOGO = "assets-source/logo.png";
const POLAROID = "assets-source/polaroid-real.jpg";
const POLAROID_IDEA = "assets-source/polaroid-idea.jpg";
const PRODUCTS = "public/images/products";
const BRAND = "public/images/brand";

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

await Promise.all([PRODUCTS, BRAND].map((d) => mkdir(d, { recursive: true })));
const pages = pagesFrom(await readFile(PDF));
if (pages.length !== 17) throw new Error(`Expected 17 pages in the photo PDF, found ${pages.length}`);

const emblem = await disc(LOGO, 627, 437, 344, 512);
await sharp(emblem).webp({ quality: 82 }).toFile(`${BRAND}/logo.webp`);
await sharp(emblem).resize(160).webp({ quality: 82 }).toFile(`${BRAND}/logo-small.webp`);

// Photos added from the dashboard live in the same file, so only this script's own entries change.
const sizes = JSON.parse(await readFile("src/data/image-sizes.json", "utf8"));
async function saveProduct(name, { data, info: { width, height } }) {
  const widths = [480, 720].filter((w) => w < width - 60).concat(width);
  // 720 is what phones load first, on dense screens that hide compression, so it is squeezed harder.
  for (const w of widths) await sharp(data).resize(w).webp({ quality: w === 720 ? 68 : 78, effort: 6 }).toFile(`${PRODUCTS}/${name}-${w}.webp`);
  sizes[name] = { width, height, widths };
}

for (const [name, page, [l, t, r, b]] of SHOTS) {
  const cropped = await sharp(pages[page - 1])
    .extract({ left: l + INSET, top: t + INSET, width: r - l - INSET * 2, height: b - t - INSET * 2 })
    .sharpen({ sigma: 0.6 })
    .toBuffer({ resolveWithObject: true });
  await saveProduct(name, cropped);
}

/**
 * The customer's own picture sits inside the polaroid. It is softened until nobody can be recognised.
 * The frame, the pockets and the embroidery stay exactly as photographed.
 */
async function polaroid(input) {
  const window = { left: 240, top: 416, width: 262, height: 336 };
  const corners = "17,21 9,30 7,326 252,325 246,14 238,9 26,9";
  const mask = Buffer.from(`<svg width="${window.width}" height="${window.height}"><polygon points="${corners}"/></svg>`);
  const soft = await sharp(input).extract(window).blur(12).ensureAlpha().png().toBuffer();
  const patch = await sharp(soft).composite([{ input: await sharp(mask).blur(1).png().toBuffer(), blend: "dest-in" }]).png().toBuffer();
  const whole = await sharp(input).composite([{ input: patch, left: window.left, top: window.top }]).png().toBuffer();
  // The camera's grain on the linen doubles the file, so it is smoothed by less than a pixel.
  return sharp(whole).extract({ left: 0, top: 95, width: 720, height: 1050 }).blur(0.6).toBuffer({ resolveWithObject: true });
}
await saveProduct("polaroid-hoop-1", await polaroid(await readFile(POLAROID)));

// The brand's own idea picture for /custom: the hoop, cut square.
await sharp(POLAROID_IDEA).extract({ left: 0, top: 148, width: 864, height: 864 }).resize(720).webp({ quality: 76, effort: 6 }).toFile("public/images/custom/polaroid-wreath.webp");

// Hero: the linen inside the lotus hoop, framed on the site by the stitched ring.
const lotus = await disc(pages[16], 335, 888, 262, 760);
await sharp(lotus).sharpen({ sigma: 0.8 }).webp({ quality: 78, effort: 6 }).toFile(`${BRAND}/hero-lotus-760.webp`);
await sharp(lotus).resize(480).webp({ quality: 78, effort: 6 }).toFile(`${BRAND}/hero-lotus-480.webp`);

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
