import type { Metadata } from "next";
import { categoryName, site } from "./data";
import type { Product } from "./types";
import { absolute } from "./urls";

type Page = { title: string; description: string; path: string; image?: string; imageAlt?: string };

export function pageMetadata({ title, description, path, image = "/images/og/default.jpg", imageAlt = site.home.heroAlt }: Page): Metadata {
  const url = absolute(path);
  const card = { url: absolute(image), width: 1200, height: 630, alt: imageAlt };
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", locale: "ar_EG", siteName: site.name, title, description, url, images: [card] },
    twitter: { card: "summary_large_image", title, description, images: [card] },
  };
}

export const shareImage = (product: Product) => `/images/og/${product.slug}.jpg`;

const organizationId = `${absolute("/")}#organization`;

export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": organizationId,
  name: site.name,
  alternateName: [site.nameLatin, "MΞNKHE𓋹"],
  url: absolute("/"),
  logo: absolute("/images/brand/logo-512.png"),
  description: site.description,
  sameAs: [site.contact.tiktokUrl, site.contact.instagramUrl, site.contact.facebookUrl].filter(Boolean),
};

export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: site.name,
  alternateName: site.nameLatin,
  url: absolute("/"),
  inLanguage: "ar",
  publisher: { "@id": organizationId },
};

export function breadcrumbSchema(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((step, i) => ({ "@type": "ListItem", position: i + 1, name: step.name, item: absolute(step.path) })),
  };
}

export function productSchema(product: Product, imageFiles: string[]) {
  const { price } = product;
  // Placeholder prices stay out of search results. Set demoPrices to false once prices are real.
  const publishPrice = price.mode !== "hidden" && !site.demoPrices;
  const offer = { priceCurrency: "EGP", availability: "https://schema.org/MadeToOrder", url: absolute(`/product/${product.slug}`) };
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.summary,
    sku: product.slug,
    category: categoryName(product.category),
    url: absolute(`/product/${product.slug}`),
    ...(imageFiles.length > 0 && { image: imageFiles.map(absolute) }),
    brand: { "@type": "Brand", name: site.name },
    ...(publishPrice && {
      offers:
        price.mode === "from"
          ? { "@type": "AggregateOffer", lowPrice: price.amount, ...offer }
          : { "@type": "Offer", price: price.amount, ...offer },
    }),
  };
}
