import { photoPath, photoSize } from "@/lib/images";
import { asset } from "@/lib/urls";

const photoFile = (id: string, width: number) => asset(photoPath(id, width));

type Props = {
  id: string;
  alt: string;
  /** CSS width of the image on the page, so phones download the small file. */
  sizes: string;
  className?: string;
  style?: React.CSSProperties;
  eager?: boolean;
};

export function Photo({ id, alt, sizes, className, style, eager = false }: Props) {
  const size = photoSize(id);
  if (!size) return null;
  const largest = size.widths[size.widths.length - 1] ?? size.width;
  return (
    // Files are already resized WebP, and a static export has no image server.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photoFile(id, largest)}
      srcSet={size.widths.map((w) => `${photoFile(id, w)} ${w}w`).join(", ")}
      sizes={sizes}
      width={size.width}
      height={size.height}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      decoding="async"
      className={className}
      style={style}
    />
  );
}
