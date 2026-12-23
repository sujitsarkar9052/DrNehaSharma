import Image from "next/image";
import { safeImageSrc } from "@/lib/portfolio/validation";

export function PortfolioImage({
  src, alt, className, fill, width, height, sizes, preload, placeholderText = "No image",
}: {
  src: string;
  alt: string;
  className?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  preload?: boolean;
  placeholderText?: string;
}) {
  const safeSrc = safeImageSrc(src);
  if (!safeSrc) {
    return <div className="affiliation-logo-placeholder" role="img" aria-label={alt}>{placeholderText}</div>;
  }
  const unoptimized = safeSrc.startsWith("/api/media/") || safeSrc.toLowerCase().endsWith(".svg");
  if (fill) {
    return <Image className={className} src={safeSrc} alt={alt} fill preload={preload} sizes={sizes} unoptimized={unoptimized} />;
  }
  return <Image className={className} src={safeSrc} alt={alt} width={width ?? 200} height={height ?? 80} unoptimized={unoptimized} />;
}
