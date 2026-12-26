import type { MetadataRoute } from "next";
import { products, site } from "@/lib/data";
import { photoPath, photoSize } from "@/lib/images";
import { absolute } from "@/lib/urls";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...site.navigation.map(({ href }) => ({ url: absolute(href) })),
    ...products.map(({ slug, images }) => ({
      url: absolute(`/product/${slug}`),
      images: images.map(({ id }) => absolute(photoPath(id, photoSize(id)?.width ?? 0))),
    })),
  ];
}
