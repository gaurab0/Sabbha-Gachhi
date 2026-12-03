import { PhotoFrame } from "../PhotoFrame";
import { PHOTOS, photoSrc, photoSrcSet } from "../../lib/photos";

const traditionFaq = [
  {
    term: "What is the Sabha?",
    detail:
      "The historic gathering of Maithil families in Saurath where matches were arranged with the consent and verified backing of the community.",
  },
  {
    term: "What is the Panji?",
    detail:
      "A family\u2019s authentic genealogical record, kept, updated, and carefully cross-verified by traditional panjikars.",
  },
  {
    term: "What has changed?",
    detail:
      "Nothing essential. The same sacred rules of lineage and honor apply — carried thoughtfully onto a quieter, secure modern platform.",
  },
];

export function Tradition() {
  return (
    <section id="tradition" className="page-section">
      <div className="column column--wide grid items-start gap-12 max-md:grid-cols-1 md:grid-cols-[1.3fr_1fr] md:gap-16 lg:gap-20">
        <div>
          <p className="eyebrow eyebrow--left">§ 01 — The Tradition</p>
          <h2 className="m-0 mb-6 text-section leading-[1.12] text-balance">
            Before there were profiles,
            <br />
            there were panjis.
          </h2>
          <div className="space-y-5">
            <p className="m-0 text-body leading-relaxed text-text/80">
              Every family keeps its story in the panji — a handwritten registry
              maintained across generations by hereditary genealogists, the
              panjikars. Before any marriage, the record is consulted: which
              line is unbroken, which branch may join which.
            </p>
            <p className="m-0 text-body leading-relaxed text-text/80">
              Saurath Sabha Gachhi was where that consultation became a
              congregation. Families gathering beneath the mango orchard, the
              gachhi, meeting panjikars face to face with the panji open before
              them.
            </p>
          </div>
        </div>
        <PhotoFrame
          src={photoSrc(PHOTOS.hastamelap)}
          srcSet={photoSrcSet(PHOTOS.hastamelap)}
          alt={PHOTOS.hastamelap.alt}
          width={PHOTOS.hastamelap.width}
          height={PHOTOS.hastamelap.height}
          aspectRatio="4/3"
          sizes="(max-width: 768px) 100vw, 38vw"
          caption="The hastamelap — families joined, records honoured."
        />
      </div>

      <dl className="column column--wide m-0 mt-12 grid grid-cols-1 border-t border-border sm:grid-cols-3">
        {traditionFaq.map((item, i) => (
          <div
            key={item.term}
            className={`py-6 sm:py-7 ${
              i === 0 ? "sm:pr-7" : i === 1 ? "sm:px-7" : "sm:pl-7"
            } ${i > 0 ? "border-t border-border sm:border-l sm:border-t-0" : ""}`}>
            <dt className="font-sans text-eyebrow font-semibold uppercase tracking-[0.12em] text-text/75">
              {item.term}
            </dt>
            <dd className="m-0 mt-3 text-body leading-relaxed text-text/80">
              {item.detail}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
