import { PhotoFrame } from "../PhotoFrame";
import { PHOTOS, photoSrc, photoSrcSet } from "../../lib/photos";

const corePrinciples = [
  {
    numeral: "I",
    title: "Dowry-Free Commitment",
    body: "Participation requires an irrevocable personal commitment to zero dowry or financial demands in any form. We treat the commercialization of marriage as an affront to our lineage.",
  },
  {
    numeral: "II",
    title: "Genealogical Authenticity",
    body: "Every introduction rests upon verified panji lineage, honoring the ancient scientific prevention of close consanguinity across seven paternal and maternal degrees.",
  },
  {
    numeral: "III",
    title: "Mutual Dignity",
    body: "Both sides meet on equal terms as honored partners in community continuity, with decisions guided by mutual respect, temperament, and shared values.",
  },
];

export function Standards() {
  return (
    <section id="about" className="border-t border-border">
      <div className="column column--wide grid items-start gap-12 page-section md:grid-cols-[0.8fr_1.4fr] md:gap-16 lg:gap-20">
        <div>
          <p className="eyebrow eyebrow--left">§ 04 — Core Standards</p>
          <h2 className="m-0 text-section leading-[1.12]">
            Our Unbending
            <br />
            Principles
          </h2>
          <div className="mt-10 max-w-[300px] max-md:max-w-[340px]">
            <PhotoFrame
              src={photoSrc(PHOTOS.saptapadi)}
              srcSet={photoSrcSet(PHOTOS.saptapadi)}
              alt={PHOTOS.saptapadi.alt}
              width={PHOTOS.saptapadi.width}
              height={PHOTOS.saptapadi.height}
              aspectRatio="4/5"
              sizes="(max-width: 768px) 80vw, 300px"
              caption="Seven steps, one vow — the saptapadi."
            />
          </div>
        </div>

        <div className="flex flex-col">
          {corePrinciples.map((item, i) => (
            <div
              key={item.title}
              className={`grid grid-cols-[auto_1fr] gap-5 sm:gap-7 ${
                i > 0 ? "mt-8 border-t border-border pt-8" : ""
              }`}>
              <span
                aria-hidden="true"
                className="ledger-num font-serif text-[1.55rem] leading-none text-primary/60">
                {item.numeral}
              </span>
              <div>
                <h3 className="m-0 mb-2.5 text-subheading font-semibold leading-snug">
                  {item.title}
                </h3>
                <p className="m-0 max-w-[38rem] text-body leading-relaxed text-text/80">
                  {item.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
