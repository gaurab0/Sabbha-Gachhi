import { useEffect } from "react";
import { PhotoFrame } from "../PhotoFrame";
import { PHOTOS, photoSrc, photoSrcSet } from "../../lib/photos";

const RULES = [
  "No public profiles, search, likes, or direct messaging.",
  "No dowry, gift, vehicle, or cash expectation.",
  "No commercial matchmaking fees or sponsored placements.",
  "No introduction made without a panjikar's review.",
];

export function Charter() {
  useEffect(() => {
    const momentLoader = new URL(
      "/assets/moments/moments.js",
      window.location.origin,
    ).href;
    import(/* @vite-ignore */ momentLoader).catch(() => {
      // Reduced motion and no-script readers keep the statement in full ink.
    });
  }, []);

  return (
    <section className="charter-band" data-moment="word-highlight">
      <div className="wrap shell charter-band__inner">
        <div className="charter-band__copy">
          <p className="kicker">04 · The charter</p>
          <h2 className="charter-statement mo-wh__text">
            A family record, kept for considered introductions. The rules are
            short: a registration can be refused at any step, by either family,
            without a reason given to the other side.
          </h2>
        </div>

        <div className="charter-band__side">
          <ul className="charter-band__rules">
            {RULES.map((rule, index) => (
              <li key={rule}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {rule}
              </li>
            ))}
          </ul>
          <div className="charter-band__photo">
            <PhotoFrame
              src={photoSrc(PHOTOS.bride)}
              srcSet={photoSrcSet(PHOTOS.bride)}
              alt={PHOTOS.bride.alt}
              width={PHOTOS.bride.width}
              height={PHOTOS.bride.height}
              aspectRatio="4 / 3"
              sizes="(max-width: 900px) 100vw, 1024px"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
