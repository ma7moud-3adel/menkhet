import catalogJson from "../src/data/catalog.json";
import ideasJson from "../src/data/ideas.json";
import siteJson from "../src/data/site.json";
import type { Content } from "../src/lib/types";

// The dashboard may empty any of these lists, and an empty list has no type of its own.
export const catalog = catalogJson as unknown as Content["catalog"];
export const ideas = ideasJson as unknown as Content["ideas"];
export const site = siteJson as Content["site"];
