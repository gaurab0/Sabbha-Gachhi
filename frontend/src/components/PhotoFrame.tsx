import { type ImgHTMLAttributes } from "react";

interface PhotoFrameProps extends ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  srcSet?: string;
  sizes?: string;
  width?: number;
  height?: number;
  aspectRatio?: string;
  caption?: string;
  priority?: boolean;
  objectPosition?: string;
  className?: string;
}

export function PhotoFrame({
  src,
  alt,
  srcSet,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 600px",
  width,
  height,
  aspectRatio = "3/2",
  caption,
  priority = false,
  objectPosition = "center",
  className = "",
  ...rest
}: PhotoFrameProps) {
  return (
    <figure className={`photo-frame-wrapper m-0 ${className}`}>
      {/* A thin warm mat inside the frame reads like a mounted print rather
          than a bordered web image. */}
      <div
        className="photo-frame relative w-full overflow-hidden rounded-[var(--radius-media)] border border-border bg-surface p-1.5"
        style={{ aspectRatio }}>
        <img
          src={src}
          srcSet={srcSet}
          sizes={sizes}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "sync" : "async"}
          // fetchPriority for React 19 / modern browsers
          {...(priority ? { fetchPriority: "high" } : {})}
          style={{ objectPosition }}
          className="photo-frame__img block h-full w-full rounded-[2px] object-cover"
          {...rest}
        />
      </div>
      {caption && (
        <figcaption className="photo-frame__caption mt-2.5 font-serif text-[0.82rem] italic leading-snug text-text/72">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
