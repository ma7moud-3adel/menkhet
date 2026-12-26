import { setContent } from "./data";
import { setImageSizes } from "./images";
import { setSite } from "./site";
import type { Content } from "./types";
import { setDraftFiles } from "./urls";

/** Swaps the published content for a draft in this tab only. `files` maps new photos to local URLs. */
export function showDraft(content: Content, files: Record<string, string>) {
  setSite(content.site);
  setImageSizes(content.sizes);
  setContent(content);
  setDraftFiles(files);
}
