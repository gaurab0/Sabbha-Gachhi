import { Link } from "react-router-dom";
import { PageHero } from "./PageHero";
import { PhotoFrame } from "./PhotoFrame";
import { PHOTOS, photoSrc, photoSrcSet } from "../lib/photos";

const melaDetails = [
  {
    label: "What",
    value:
      "Saurath Mela is a traditional gathering where Maithil families come together around the panji system and the customs of marriage.",
  },
  {
    label: "Where",
    value: "Saurath Sabha Gachhi, Madhubani, Bihar",
  },
  {
    label: "When",
    value:
      "Traditionally held annually during the Hindu month of Ashadh. Dates vary each year according to the calendar.",
  },
];

const thingsToKnow = [
  "Families traditionally attend together and consult panjikars regarding lineage and marriage eligibility.",
  "The gathering is rooted in the panji tradition, where genealogical records have been maintained and consulted across generations.",
  "There is no requirement to register online in order to attend the mela in person.",
  "Families are encouraged to take their time, ask questions, and follow their own family customs.",
];

export default function SaurathMelaPage() {
  return (
    <main>
      <PageHero
        eyebrow="An annual tradition"
        title="The Saurath Mela"
        lead="For generations, families have gathered at Saurath Sabha Gachhi to meet, consult the panjikars, and continue a tradition rooted in Maithil genealogy and community."
        photo="heroMandap"
        caption="The gachhi at Saurath — families gathering as they have for centuries."
        priority
        actions={
          <>
            <Link to="/about" className="btn-outline">
              The panji tradition
            </Link>
            <Link to="/support" className="btn-primary">
              Support the Sabha
            </Link>
          </>
        }
      />

      <section className="border-t border-border">
        <div className="column page-section">
          <div className="section-header">
            <p className="eyebrow eyebrow--left">About the gathering</p>
            <h2 className="text-section m-0 leading-tight">
              A place where families have gathered for generations
            </h2>
          </div>
          <div className="max-w-[42rem] space-y-5 text-body leading-relaxed text-text/80">
            <p>
              Saurath, near Madhubani in Bihar, is traditionally associated
              with the annual Sabha Gachhi gathering of Maithil families.
              The mela has long been connected with the panjikars and the
              careful keeping and consultation of genealogical records.
            </p>
            <p>
              Families who continue to observe this tradition may visit in
              person, meet with panjikars, and discuss family lineage and
              marriage customs in the manner followed by their families.
            </p>
            <p>
              The gathering is not a marketplace for matches. It is a
              community tradition, and for many families it remains a quiet
              opportunity to reconnect with a practice carried across
              generations.
            </p>
          </div>
          <div className="quote-block mt-10 max-w-[42rem]">
            <p className="text-heading text-primary mb-3">
              “The panji is not simply a record of names. It carries the
              memory of families across generations.”
            </p>
            <p className="text-body leading-relaxed text-text/80">
              The mela and panji tradition have historically placed importance
              on knowing one's lineage before marriage.
            </p>
          </div>
          <div className="mt-10 max-w-[42rem]">
            <PhotoFrame
              src={photoSrc(PHOTOS.hastamelap)}
              srcSet={photoSrcSet(PHOTOS.hastamelap)}
              alt={PHOTOS.hastamelap.alt}
              width={PHOTOS.hastamelap.width}
              height={PHOTOS.hastamelap.height}
              aspectRatio="4/3"
              sizes="(max-width: 768px) 100vw, 620px"
              caption="Lineage consulted, hands joined."
            />
          </div>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="column page-section">
          <div className="section-header">
            <p className="eyebrow eyebrow--left">Planning a visit</p>
            <h2 className="text-section m-0">The essentials</h2>
          </div>
          <dl className="m-0 max-w-[42rem] border-t border-border">
            {melaDetails.map((detail) => (
              <div
                key={detail.label}
                className="grid gap-2 border-b border-border py-5 sm:grid-cols-[6.5rem_1fr] sm:gap-8">
                <dt className="font-sans text-eyebrow font-semibold uppercase tracking-[0.12em] text-text/72">
                  {detail.label}
                </dt>
                <dd className="m-0 max-w-[46ch] text-body leading-relaxed text-text/80">
                  {detail.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="column page-section">
          <div className="section-header">
            <p className="eyebrow eyebrow--left">For families attending</p>
            <h2 className="text-section m-0 mb-4">What to expect</h2>
            <p className="text-body max-w-[42rem] leading-relaxed text-text/80">
              The mela can be busy, but families need not approach it as a
              hurried process. Take the time to speak with the appropriate
              panjikar and understand the information being discussed.
            </p>
          </div>
          <ol className="m-0 flex list-none flex-col gap-7 p-0">
            {thingsToKnow.map((item, i) => (
              <li key={item} className="flex items-start gap-5">
                <span className="step-number">{i + 1}</span>
                <p className="text-body leading-relaxed text-text/80">{item}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12 max-w-[42rem]">
            <PhotoFrame
              src={photoSrc(PHOTOS.havan)}
              srcSet={photoSrcSet(PHOTOS.havan)}
              alt={PHOTOS.havan.alt}
              width={PHOTOS.havan.width}
              height={PHOTOS.havan.height}
              aspectRatio="21/9"
              sizes="(max-width: 768px) 100vw, 620px"
              caption="A quiet place to listen, consult, and preserve a living tradition."
            />
          </div>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="column page-section">
          <div className="section-header">
            <p className="eyebrow eyebrow--left">A living tradition</p>
            <h2 className="text-section m-0 mb-4 leading-tight">
              Come with patience, curiosity, and respect
            </h2>
          </div>
          <p className="text-body max-w-[42rem] leading-relaxed text-text/80">
            Every family approaches marriage and genealogy differently. The
            mela is a place to listen, consult, and preserve a tradition in a
            way that remains meaningful to families today.
          </p>
        </div>
      </section>
    </main>
  );
}
