import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { findProduct, products } from "@/lib/data";
import { photoPath, photoSize } from "@/lib/images";
import { breadcrumbSchema, pageMetadata, productSchema, shareImage } from "@/lib/seo";
import { ProductView } from "@/views/product";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => products.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = findProduct((await params).slug);
  if (!product) return {};
  return pageMetadata({
    title: `${product.name} | تطريز يدوي من منخت`,
    description: `${product.summary} تطريز يدوي مصري على الطلب من منخت.`,
    path: `/product/${product.slug}`,
    image: shareImage(product),
    imageAlt: product.images[0]?.alt,
  });
}

export default async function ProductPage({ params }: Props) {
  const product = findProduct((await params).slug);
  if (!product) notFound();

  const files = product.images.map(({ id }) => photoPath(id, photoSize(id)?.width ?? 0));
  return (
    <>
      <ProductView product={product} />
      <JsonLd data={productSchema(product, files)} />
      <JsonLd data={breadcrumbSchema([{ name: "الرئيسية", path: "/" }, { name: "المعرض", path: "/gallery" }, { name: product.name, path: `/product/${product.slug}` }])} />
    </>
  );
}
