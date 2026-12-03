import type { ReactNode } from "react";
import { PhotoFrame } from "../PhotoFrame";
import { PHOTOS, photoSrc, photoSrcSet } from "../../lib/photos";

const methodStages = [
  {
    number: "01",
    title: "Invitation from Community",
    body: "Access is extended solely through verified families already within the Sabha circle. There is no open registration or public listing.",
  },
  {
    number: "02",
    title: "Panji Verification",
    body: "Your family's ancestral records (mool and gotra) are examined and certified through our network of recognized genealogists (*Panjikars*).",
  },
  {
    number: "03",
    title: "Facilitated Introductions",
    body: "Once genealogy and non-negotiable dowry-free commitments are affirmed, introductions take place discreetly between respected families.",
  },
];

/** Render the single *emphasis* used in the stage copy without showing the
 *  markdown-style asterisks. */
function withEmphasis(text: string): ReactNode[] {
  return text.split(/\*(.+?)\*/g).map((part, i) =>
    i % 2 === 1 ? <em key={i}>{part}</em> : part,
  );
}

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-t border-border">
      <div className="column column--wide page-section">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <p className="eyebrow eyebrow--left">§ 03 — The Method</p>
            <h2 className="m-0 mb-5 text-section leading-[1.12] text-balance">
              How Sabha Gachhi Works
            </h2>
            <p className="m-0 mb-10 max-w-[30rem] text-body leading-relaxed text-text/75">
              A deliberate, three-stage pathway designed for utmost solemnity
              and authentic verification.
            </p>
            <PhotoFrame
              src={photoSrc(PHOTOS.havan)}
              srcSet={photoSrcSet(PHOTOS.havan)}
              alt={PHOTOS.havan.alt}
              width={PHOTOS.havan.width}
              height={PHOTOS.havan.height}
              aspectRatio="4/3"
              sizes="(max-width: 1024px) 100vw, 34vw"
              caption="Every introduction begins with ritual, consent, and verified lineage."
            />
          </div>

          <ol className="m-0 grid list-none p-0">
            {methodStages.map((step, i) => (
              <li
                key={step.number}
                className={`grid grid-cols-[auto_1fr] gap-5 sm:gap-8 ${
                  i === 0
                    ? "pb-8"
                    : `border-t border-border pt-8 ${
                        i === methodStages.length - 1 ? "pb-0" : "pb-8"
                      }`
                }`}>
                <span
                  aria-hidden="true"
                  className="ledger-num font-serif text-[clamp(2.6rem,5vw,4rem)] font-normal leading-[0.85] text-primary/60">
                  {step.number}
                </span>
                <div className="pt-1">
                  <h3 className="m-0 mb-2.5 text-subheading font-semibold leading-snug">
                    <span className="sr-only">Stage {step.number}: </span>
                    {step.title}
                  </h3>
                  <p className="m-0 max-w-[34rem] text-body leading-relaxed text-text/80">
                    {withEmphasis(step.body)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
