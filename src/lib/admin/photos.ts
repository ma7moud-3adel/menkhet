import { photoPath } from "@/lib/images";
import type { ImageSize } from "@/lib/types";
import type { NewFiles } from "./content";

export const PHOTO_TYPES = "image/jpeg,image/png,image/webp";
/** Phones load the 720 file first, on dense screens that hide compression, so it is squeezed harder. */
const WIDTHS = [480, 720];
const LARGEST = 1200;
const qualityFor = (width: number) => (width === 720 ? 0.72 : 0.8);

const toBlob = (canvas: HTMLCanvasElement, type: string, quality: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

/** Draws a crop of the photo at the size we need. Redrawing also drops the camera and location data. */
async function draw(photo: ImageBitmap, crop: { x: number; y: number; width: number; height: number }, width: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = Math.round((crop.height / crop.width) * width);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No canvas");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingQuality = "high";
  context.drawImage(photo, crop.x, crop.y, crop.width, crop.height, 0, 0, canvas.width, canvas.height);

  const webp = await toBlob(canvas, "image/webp", qualityFor(width));
  // Safari may answer with a huge PNG. Send a small JPEG and let the site's build turn it into WebP.
  const blob = webp?.type === "image/webp" ? webp : await toBlob(canvas, "image/jpeg", 0.85);
  if (!blob) throw new Error("Could not compress the photo");
  return { blob, height: canvas.height };
}

const open = (file: File) => createImageBitmap(file, { imageOrientation: "from-image" });

/** One product photo in every size the site asks for. */
export async function productPhoto(file: File, id: string): Promise<{ size: ImageSize; files: NewFiles }> {
  const photo = await open(file);
  try {
    const width = Math.min(photo.width, LARGEST);
    const widths = [...WIDTHS.filter((w) => w < width - 60), width];
    const files: NewFiles = {};
    let height = 0;
    for (const w of widths) {
      const drawn = await draw(photo, { x: 0, y: 0, width: photo.width, height: photo.height }, w);
      files[photoPath(id, w)] = drawn.blob;
      height = drawn.height;
    }
    return { size: { width, height, widths }, files };
  } finally {
    photo.close();
  }
}

/** The middle square of a photo, once per requested size. */
export async function squarePhotos(file: File, sizes: Record<string, number>): Promise<NewFiles> {
  const photo = await open(file);
  try {
    const side = Math.min(photo.width, photo.height);
    const crop = { x: (photo.width - side) / 2, y: (photo.height - side) / 2, width: side, height: side };
    const files: NewFiles = {};
    for (const [path, width] of Object.entries(sizes)) files[path] = (await draw(photo, crop, width)).blob;
    return files;
  } finally {
    photo.close();
  }
}
