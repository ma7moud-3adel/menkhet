import sizesJson from "@/data/image-sizes.json";
import type { ImageSizes } from "./types";

let sizes: ImageSizes = sizesJson;

export const photoSize = (id: string) => sizes[id];
export const photoPath = (id: string, width: number) => `/images/products/${id}-${width}.webp`;

/** Only for the dashboard's preview, see lib/preview.ts. */
export const setImageSizes = (next: ImageSizes) => void (sizes = next);
