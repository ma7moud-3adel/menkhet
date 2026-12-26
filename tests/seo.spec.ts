import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import catalog from "../src/data/catalog.json";
import site from "../src/data/site.json";

const shown = catalog.products.filter((p) => p.visible);
const attribute = (html: string, pattern: RegExp) => html.match(pattern)?.[1] ?? "";
const fileFor = (url: string) => `out${url.slice(site.url.length)}`;

test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "same files for every device"));

for (const product of shown) {
  test(`product page is complete for search: ${product.slug}`, () => {
    const html = readFileSync(`out/product/${product.slug}/index.html`, "utf8");
    expect(html).toContain('<html lang="ar" dir="rtl"');
    expect(attribute(html, /<title>([^<]+)/)).toContain(product.name);
    expect(attribute(html, /name="description" content="([^"]+)/)).toContain(product.summary.slice(0, 20));
    expect(attribute(html, /rel="canonical" href="([^"]+)/)).toBe(`${site.url}/product/${product.slug}/`);
    expect(attribute(html, /name="twitter:card" content="([^"]+)/)).toBe("summary_large_image");
    const image = attribute(html, /property="og:image" content="([^"]+)/);
    expect(existsSync(fileFor(image)), image).toBe(true);

    const schemas = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1] ?? "{}"));
    const schema = schemas.find((s) => s["@type"] === "Product");
    expect(schema.name).toBe(product.name);
    for (const file of schema.image ?? []) expect(existsSync(fileFor(file)), file).toBe(true);
    if (site.demoPrices) expect(schema.offers).toBeUndefined();
    expect(schemas.some((s) => s["@type"] === "Organization")).toBe(true);
  });
}

test("sitemap and robots list the public pages", () => {
  const sitemap = readFileSync("out/sitemap.xml", "utf8");
  for (const { slug } of shown) expect(sitemap).toContain(`<loc>${site.url}/product/${slug}/</loc>`);
  for (const { href } of site.navigation) expect(sitemap).toContain(`<loc>${site.url}${href === "/" ? "/" : `${href}/`}</loc>`);
  expect(readFileSync("out/robots.txt", "utf8")).toContain(`${site.url}/sitemap.xml`);
});

test("hidden pieces stay out of the site until they have a photo", () => {
  expect(catalog.products.find((p) => p.slug === "polaroid-hoop")?.visible).toBe(false);
  expect(existsSync("out/product/polaroid-hoop/index.html")).toBe(false);
  for (const file of ["sitemap.xml", "index.html", "gallery/index.html"]) expect(readFileSync(`out/${file}`, "utf8")).not.toMatch(/polaroid|البولارويد/);
});
