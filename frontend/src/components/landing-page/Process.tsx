import { BookOpenText, EnvelopeSimple, Handshake } from "@phosphor-icons/react";
import { PhotoFrame } from "../PhotoFrame";
import { PHOTOS, photoSrc, photoSrcSet } from "../../lib/photos";

const STEPS = [
  {
    icon: EnvelopeSimple,
    title: "An invitation",
    body: "A family already inside the circle proposes another. There is no directory to browse and no profile to message.",
  },
  {
    icon: BookOpenText,
    title: "The record",
    body: "A panjikar reads both lines, the gotra and the mool gram. A close sapinda relation ends the proposal there.",
  },
  {
    icon: Handshake,
    title: "The introduction",
    body: "If the records are clear, the panjikar puts the families in touch. Either side may decline without giving a reason.",
  },
];

export function Process() {
  return (
    <section className="home-process">
      <div className="wrap shell">
        <div className="section-head">
          <p className="kicker">03 · How it works</p>
          <h2>Three steps. No feed.</h2>
          <p className="home-lede">
            The work happens between families and a panjikar, not in a public
            marketplace.
          </p>
        </div>

        <div className="process-grid">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <article key={step.title} className="process-card">
                <div className="process-card__top">
                  <span className="process-card__num">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <Icon aria-hidden="true" weight="regular" />
                </div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </article>
            );
          })}
        </div>

        <p className="process-note">
          Nothing is public, and nothing is shared until a family agrees to it.
        </p>

        <div className="process-photo">
          <PhotoFrame
            src={photoSrc(PHOTOS.saurathWide)}
            srcSet={photoSrcSet(PHOTOS.saurathWide)}
            alt={PHOTOS.saurathWide.alt}
            width={PHOTOS.saurathWide.width}
            height={PHOTOS.saurathWide.height}
            aspectRatio="21 / 9"
            sizes="(max-width: 900px) 100vw, 1280px"
            objectPosition="center 55%"
          />
          <p className="process-photo__caption">Saurath, each Ashadh.</p>
        </div>
      </div>
    </section>
  );
}
