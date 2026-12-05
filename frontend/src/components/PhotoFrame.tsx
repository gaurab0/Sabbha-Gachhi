import { type ImgHTMLAttributes } from "react";

interface PhotoFrameProps
  extends Omit<
    ImgHTMLAttributes<HTMLImageElement>,
    "src" | "alt" | "width" | "height" | "loading" | "decoding"
  > {
  src: string;
  alt: string;
  srcSet?: string;
  sizes?: string;
  width?: number;
  height?: number;
  aspectRatio?: string;
  priority?: boolean;
  objectPosition?: string;
  className?: string;
}

/**
 * Square-cornered photograph with no caption, border, shadow or hover lift.
 * The image is the content; nothing is stacked underneath it.
 */
export function PhotoFrame({
  src,
  alt,
  srcSet,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 600px",
  width,
  height,
  aspectRatio = "3 / 2",
  priority = false,
  objectPosition = "center",
  className = "",
  ...rest
}: PhotoFrameProps) {
  return (
    <figure className={`media ${className}`}>
      <div className="media__frame" style={{ aspectRatio }}>
        <img
          src={src}
          srcSet={srcSet}
          sizes={sizes}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "sync" : "async"}
          fetchPriority={priority ? "high" : "auto"}
          style={{ objectPosition }}
          className="media__img"
          {...rest}
        />
      </div>
    </figure>
  );
}
