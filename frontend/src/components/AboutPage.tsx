import { Link } from "react-router-dom";
import { PageHero } from "./PageHero";

const commitments = [
  {
    numeral: "I",
    title: "Dowry-free, without exception",
    body: "Participation rests on an irrevocable commitment to zero dowry or financial demands in any form. The commercialisation of marriage is treated as an affront to lineage, not a custom to negotiate.",
  },
  {
    numeral: "II",
    title: "Lineage checked before introduction",
    body: "Every introduction rests on a verified panji record, honouring the ancient check against close consanguinity across seven paternal and maternal degrees.",
  },
  {
    numeral: "III",
    title: "Discretion as the default",
    body: "No public profiles, no searchable directory, no data sale. Family records are held with the discretion of the traditional Sabha and shared only when a proposal is made.",
  },
];

export default function AboutPage() {
  return (
    <main>
      <PageHero
        eyebrow="Our mission"
        title={
          <>
            A dignified continuation of the <em>panji</em> tradition
          </>
        }
        lead={
          <>
            Sabha Gachhi is a private, non-profit community platform preserving
            genealogy-verified, dowry-free introductions through the Saurath
            Sabha Gachhi tradition. We are not a dating service: families remain
            at the centre, with panjikars guiding the careful work of reviewing
            lineage and making introductions.
          </>
        }
        photo="hastamelap"
        caption="The hastamelap — two families joined in trust."
        priority
        actions={
          <>
            <Link to="/request-invite" className="btn-primary">
              Request an invitation
            </Link>
            <Link to="/mela" className="btn-outline">
              Learn about Saurath Mela
            </Link>
          </>
        }
      />

      <section className="border-t border-border">
        <div className="column column--wide page-section grid items-start gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-16 lg:gap-20">
          <div>
            <p className="eyebrow eyebrow--left">§ 01 — What we hold to</p>
            <h2 className="m-0 text-section leading-[1.12] text-balance">
              Three commitments,
              <br />
              held in common
            </h2>
          </div>

          <div className="flex flex-col">
            {commitments.map((commitment, i) => (
              <div
                key={commitment.title}
                className={`grid grid-cols-[auto_1fr] gap-5 sm:gap-7 ${
                  i > 0 ? "mt-8 border-t border-border pt-8" : ""
                }`}>
                <span
                  aria-hidden="true"
                  className="font-serif text-[1.55rem] leading-none text-primary/60">
                  {commitment.numeral}
                </span>
                <div>
                  <h3 className="m-0 mb-2.5 text-subheading font-semibold leading-snug">
                    {commitment.title}
                  </h3>
                  <p className="m-0 max-w-[38rem] text-body leading-relaxed text-text/80">
                    {commitment.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="column column--narrow page-section text-center">
          <p className="eyebrow">Begin with an introduction</p>
          <h2 className="m-0 mb-4 text-section leading-[1.12] text-balance">
            If your family keeps this tradition, we would be glad to hear from
            you.
          </h2>
          <p className="m-0 mb-8 text-body leading-relaxed text-text/80">
            Registration begins with a sponsor from within the Sabha circle, a
            private account, and the lineage record your family already holds.
          </p>
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/request-invite" className="btn-primary">
              Request an invitation
            </Link>
            <Link to="/status-check" className="btn-outline">
              Check a registration status
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
