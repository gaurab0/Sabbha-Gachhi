import { Link } from "react-router-dom";
import { PhotoFrame } from "../PhotoFrame";
import { PHOTOS, photoSrc, photoSrcSet } from "../../lib/photos";

const heroProof = [
  {
    term: "Origin & History",
    detail:
      "Centuries of community assembly in the shade of Saurath\u2019s orchards",
  },
  {
    term: "Uncompromising Ethic",
    detail: "Strictly dowry-free introductions anchored in mutual respect",
  },
  {
    term: "Record Verification",
    detail:
      "Multi-generational genealogy authenticated by authorized Panjikars",
  },
];

const HERO_SIZES = "(max-width: 768px) 100vw, (max-width: 1200px) 46vw, 540px";

export function Hero() {
  return (
    <section className="page-section hero-section">
      <div className="column column--wide">
        <div className="grid items-center gap-10 md:grid-cols-[1.15fr_0.85fr] md:gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
          <div className="max-w-[36rem]">
            <p className="eyebrow eyebrow--left rise rise--1">
              Saurath Sabha Gachhi Panji Tradition
            </p>
            <h1 className="rise rise--2 text-display m-0 mb-4 font-medium leading-[1.05] text-balance sm:mb-6">
              Continuing a Tradition of{" "}
              <em className="font-medium">Dignified Matchmaking</em>
            </h1>
            <p className="rise rise--3 m-0 mb-6 max-w-[34rem] text-body leading-relaxed text-text/80 sm:mb-9">
              A private, non-profit platform preserving the seven-century panji
              tradition — dowry-free, genealogy-verified matchmaking by
              invitation only.
            </p>
            <div className="rise rise--4 flex flex-row flex-wrap items-center gap-3">
              <Link to="/request-invite" className="btn-primary whitespace-nowrap px-3 text-[0.85rem] sm:px-5 sm:text-body">
                Request an invitation
              </Link>
              <Link to="/about" className="btn-outline whitespace-nowrap px-3 text-[0.85rem] sm:px-5 sm:text-body">
                Read our charter
              </Link>
            </div>
          </div>
          <PhotoFrame
            src={photoSrc(PHOTOS.heroMandap)}
            srcSet={photoSrcSet(PHOTOS.heroMandap)}
            alt={PHOTOS.heroMandap.alt}
            width={PHOTOS.heroMandap.width}
            height={PHOTOS.heroMandap.height}
            aspectRatio="4/5"
            priority
            sizes={HERO_SIZES}
            objectPosition="center 42%"
            className="hero-photo rise rise--2 md:mt-2"
            caption="Saurath Sabha Gachhi — where Maithil families have gathered beneath the gachhi for generations."
          />
        </div>

        <dl className="rise rise--4 m-0 mt-8 grid grid-cols-1 border-t border-border sm:mt-10 sm:grid-cols-3">
          {heroProof.map((item, i) => (
            <div
              key={item.term}
              className={`border-b border-border py-4 last:border-b-0 sm:border-b-0 sm:py-5 ${
                i === 0
                  ? "sm:pr-7"
                  : i === 1
                    ? "sm:border-l sm:border-border sm:px-7"
                    : "sm:border-l sm:border-border sm:pl-7"
              }`}>
              <dt className="flex items-baseline gap-2 font-sans text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-text/70 sm:gap-3 sm:text-eyebrow sm:tracking-[0.14em]">
                <span
                  aria-hidden="true"
                  className="ledger-num font-serif text-[1.1rem] font-normal leading-none tracking-normal text-primary/85 sm:text-[1.4rem]">
                  0{i + 1}
                </span>
                {item.term}
              </dt>
              <dd className="m-0 mt-2 text-[0.85rem] leading-snug text-text/80 sm:mt-3 sm:text-body sm:leading-normal">
                {item.detail}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
