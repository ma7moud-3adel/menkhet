import { site } from "./site";

const siteUrl = site.url.replace(/\/$/, "");
export const basePath = new URL(site.url).pathname.replace(/\/$/, "");

let draftFiles: Record<string, string> = {};

/** Path to a file in public/, with the GitHub Pages prefix that plain <img> tags need. */
export const asset = (path: string) => draftFiles[path] ?? `${basePath}${path}`;

/** Only for the dashboard's preview, see lib/preview.ts. Maps a path to a photo that is still on this device. */
export const setDraftFiles = (files: Record<string, string>) => void (draftFiles = files);

/** Full public URL. Pages end in a slash, files do not. */
export function absolute(path: string) {
  const isFile = /\.[a-z0-9]+$/i.test(path);
  return siteUrl + (isFile || path.endsWith("/") ? path : `${path}/`);
}
