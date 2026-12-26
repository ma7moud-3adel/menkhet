import site from "@/data/site.json";

const siteUrl = site.url.replace(/\/$/, "");
export const basePath = new URL(site.url).pathname.replace(/\/$/, "");

/** Path to a file in public/, with the GitHub Pages prefix that plain <img> tags need. */
export const asset = (path: string) => `${basePath}${path}`;

/** Full public URL. Pages end in a slash, files do not. */
export function absolute(path: string) {
  const isFile = /\.[a-z0-9]+$/i.test(path);
  return siteUrl + (isFile || path.endsWith("/") ? path : `${path}/`);
}
