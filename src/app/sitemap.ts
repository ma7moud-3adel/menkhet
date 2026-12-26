import type { MetadataRoute } from "next";
import { photoSize } from "@/components/photo";
import { products, site } from "@/lib/data";
import { absolute } from "@/lib/urls";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...site.navigation.map(({ href }) => ({ url: absolute(href) })),
    ...products.map(({ slug, images }) => ({
      url: absolute(`/product/${slug}`),
      images: images.map(({ id }) => absolute(`/images/products/${id}-${photoSize(id)?.width}.webp`)),
    })),
  ];
}
