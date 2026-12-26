// Makes the files that follow from the content: share images and icons.
// Runs by itself before every build, so a photo or logo changed in the dashboard needs nothing else.
import { mkdir, open, readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const read = async (name) => JSON.parse(await readFile(`src/data/${name}.json`, "utf8"));
const [site, catalog, sizes] = await Promise.all([read("site"), read("catalog"), read("image-sizes")]);
const file = (path) => join("public", path);
const OG = file("/images/og");

/** Some browsers cannot write WebP and upload JPEG bytes under the .webp name. Convert those here. */
async function fixFormat(path) {
  const handle = await open(path);
  const { buffer } = await handle.read(Buffer.alloc(12), 0, 12, 0);
  await handle.close();
  if (buffer.toString("latin1", 8, 12) === "WEBP") return;
  const webp = await sharp(await readFile(path)).webp({ quality: 76, effort: 6 }).toBuffer();
  await sharp(webp).toFile(path);
  console.log(`converted to WebP: ${path}`);
}

const images = await readdir(file("/images"), { recursive: true });
await Promise.all(images.filter((name) => name.endsWith(".webp")).map((name) => fixFormat(file(`/images/${name}`))));

const round = (size) => Buffer.from(`<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}"/></svg>`);
const emblem = (size) =>
  sharp(file(site.logo)).resize(size, size, { fit: "cover" }).ensureAlpha().composite([{ input: round(size), blend: "dest-in" }]).png().toBuffer();

const [small, large] = await Promise.all([emblem(340), emblem(512)]);
const stitches = Buffer.from(
  `<svg width="1200" height="630"><rect x="24" y="24" width="1152" height="582" rx="10" fill="none" stroke="#9C6F4B" stroke-width="4" stroke-dasharray="20 11" stroke-linecap="round"/></svg>`,
);

async function shareCard(photo, name, fit = "cover") {
  const right = await sharp(photo).resize(560, 534, { fit, background: "#F7F1E8" }).toBuffer();
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#F7F1E8" } })
    .composite([{ input: right, left: 592, top: 48 }, { input: small, left: 150, top: 145 }, { input: stitches }])
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(join(OG, `${name}.jpg`));
}

await mkdir(OG, { recursive: true });
await Promise.all([
  sharp(large).resize(96, 96).png().toFile("src/app/icon.png"),
  sharp(large).resize(180, 180).flatten({ background: "#F7F1E8" }).png().toFile("src/app/apple-icon.png"),
  sharp(large).png({ palette: true }).toFile(file("/images/brand/logo-512.png")),
  shareCard(file(`${site.home.heroImage}-760.webp`), "default", "contain"),
  ...catalog.products.flatMap(({ slug, visible, images: [cover] }) => {
    const size = cover && sizes[cover.id];
    return visible && size ? [shareCard(file(`/images/products/${cover.id}-${size.width}.webp`), slug)] : [];
  }),
]);
