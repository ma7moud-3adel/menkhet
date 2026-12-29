// Serves the static export the way GitHub Pages does, under the same path prefix.
// Run with: npm run preview
import { createReadStream } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { networkInterfaces } from "node:os";
import { extname, join, normalize, resolve, sep } from "node:path";
import { createGzip } from "node:zlib";

const root = resolve("out");
const site = JSON.parse(await readFile("src/data/site.json", "utf8"));
const base = new URL(site.url).pathname.replace(/\/$/, "");
const port = Number(process.env.PORT ?? 4173);
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".webp": "image/webp",
  ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ico": "image/x-icon",
  ".mp4": "video/mp4", ".webm": "video/webm",
};

async function find(path) {
  const file = normalize(join(root, path));
  if (file !== root && !file.startsWith(root + sep)) return null;
  const info = await stat(file).catch(() => null);
  if (info?.isFile()) return file;
  const index = join(file, "index.html");
  return info?.isDirectory() && (await stat(index).catch(() => null)) ? index : null;
}

createServer(async (request, response) => {
  let path;
  try {
    path = decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname);
  } catch {
    return response.writeHead(400).end();
  }
  if (base && (path === "/" || path === base)) return response.writeHead(302, { Location: `${base}/` }).end();
  const found = path.startsWith(`${base}/`) ? await find(path.slice(base.length)) : null;
  const file = found ?? join(root, "404.html");
  const type = TYPES[extname(file)] ?? "application/octet-stream";
  // Safari only plays a video it can ask for in parts.
  const range = found && /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? "");
  if (range) {
    const { size } = await stat(file);
    const start = Number(range[1]);
    const end = Math.min(range[2] ? Number(range[2]) : size - 1, size - 1);
    if (start > end) return response.writeHead(416, { "Content-Range": `bytes */${size}` }).end();
    response.writeHead(206, { "Content-Type": type, "Accept-Ranges": "bytes", "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": end - start + 1 });
    return createReadStream(file, { start, end }).pipe(response);
  }
  const zip = /text|json|xml|javascript/.test(type) && /gzip/.test(request.headers["accept-encoding"] ?? "");
  response.writeHead(found ? 200 : 404, { "Content-Type": type, "Cache-Control": "max-age=600", ...(zip && { "Content-Encoding": "gzip" }) });
  const stream = createReadStream(file);
  (zip ? stream.pipe(createGzip()) : stream).pipe(response);
}).listen(port, () => {
  console.log(`Menkhet preview: http://localhost:${port}${base}/`);
  for (const address of Object.values(networkInterfaces()).flat()) {
    if (address?.family === "IPv4" && !address.internal) console.log(`On your network:  http://${address.address}:${port}${base}/`);
  }
});
