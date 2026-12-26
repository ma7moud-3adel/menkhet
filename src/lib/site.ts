import siteJson from "@/data/site.json";
import type { Site } from "./types";

/** Small enough for client components. Everything else about content lives in data.ts. */
export let site: Site = siteJson;

/** Only for the dashboard's preview, see lib/preview.ts. */
export const setSite = (next: Site) => void (site = next);
