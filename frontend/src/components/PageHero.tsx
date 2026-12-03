import type { ReactNode } from "react";
import { PhotoFrame } from "./PhotoFrame";
import { PHOTOS, type PhotoKey, photoSrc, photoSrcSet } from "../lib/photos";

interface PageHeroProps {
  eyebrow: string;
  title: ReactNode;
  lead: ReactNode;
  photo: PhotoKey;
  caption?: string;
  actions?: ReactNode;
  priority?: boolean;
}

/**
 * Editorial hero shared by the static pages: oversized serif headline and a
 * flush lead on the left, a mounted photograph on the right. On phones the
 * image follows the copy so the first screen stays legible.
 */
export function PageHero({
  eyebrow,
  title,
  lead,
  photo,
  caption,
  actions,
  priority = false,
}: PageHeroProps) {
  const image = PHOTOS[photo];

  return (
    <section className="page-section">
      <div className="column column--wide grid items-center gap-10 md:grid-cols-[1.05fr_0.95fr] md:gap-14 lg:gap-20">
        <div>
          <p className="eyebrow eyebrow--left rise rise--1">{eyebrow}</p>
          <h1 className="rise rise--2 m-0 mb-5 text-display leading-[1.05] text-balance">
            {title}
          </h1>
          <p className="rise rise--3 m-0 max-w-[38rem] text-body leading-relaxed text-text/80">
            {lead}
          </p>
          {actions && (
            <div className="rise rise--4 mt-8 flex flex-col items-stretch gap-3 [&>a]:whitespace-nowrap sm:flex-row sm:items-center">
              {actions}
            </div>
          )}
        </div>
        <PhotoFrame
          src={photoSrc(image)}
          srcSet={photoSrcSet(image)}
          alt={image.alt}
          width={image.width}
          height={image.height}
          aspectRatio="4/3"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 46vw, 520px"
          priority={priority}
          caption={caption}
          className="rise rise--2"
        />
      </div>
    </section>
  );
}
