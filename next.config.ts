import type { NextConfig } from "next";
import site from "./src/data/site.json";

// GitHub Pages serves project sites from /<repo>. The path comes from the site URL, so
// changing `url` in site.json to a custom domain is enough to move the whole site.
const basePath = new URL(site.url).pathname.replace(/\/$/, "");

const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  reactStrictMode: true,
  turbopack: { root: __dirname },
};

export default config;
