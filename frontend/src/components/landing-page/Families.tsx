import { useEffect } from "react";
import { PHOTOS, photoSrc, photoSrcSet } from "../../lib/photos";

const CHAPTERS = [
  {
    photo: PHOTOS.haldiFamily,
    title: "An invitation",
    body: "A family already inside the circle proposes another. There is no directory to browse and no profile to message.",
  },
  {
    photo: PHOTOS.haldiRitual,
    title: "The record",
    body: "A panjikar reads both lines, the gotra and the mool gram. A close sapinda relation ends the proposal there.",
  },
  {
    photo: PHOTOS.bride,
    title: "The introduction",
    body: "If the records are clear, the panjikar puts the families in touch. Either side may decline without giving a reason.",
  },
];

export function Families() {
  useEffect(() => {
    // The skill's photo-chapters moment needs the rendered markup before it mounts.
    const momentLoader = new URL("/assets/moments/moments.js", window.location.origin).href;
    import(/* @vite-ignore */ momentLoader).catch(() => {
      // Reduced motion and no-script readers keep the static chapter layout.
    });
  }, []);

  return (
    <section
      id="families"
      className="section chapters-section"
      data-moment="photo-chapters"
    >
      <div className="wrap shell mo-ph">
        <div className="mo-ph__head">
          <p className="rail-label">
            <span className="rail-number">03</span> The families
          </p>
          <h2 className="heading">Three families, one record.</h2>
          <p className="lede">
            The work happens between families and a panjikar, not in a feed.
            These are the three points where a record becomes an introduction.
          </p>
        </div>

        <ol className="mo-ph__list">
          {CHAPTERS.map((chapter) => (
            <li key={chapter.title} className="mo-ph__ch">
              <figure className="mo-ph__pic">
                <img
                  src={photoSrc(chapter.photo)}
                  srcSet={photoSrcSet(chapter.photo)}
                  alt={chapter.photo.alt}
                  width={chapter.photo.width}
                  height={chapter.photo.height}
                  sizes="(max-width: 1024px) 100vw, 1024px"
                  loading="lazy"
                  decoding="async"
                />
              </figure>
              <h3>{chapter.title}</h3>
              <p>{chapter.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
