import { Link } from "react-router-dom";
import { PhotoFrame } from "./PhotoFrame";
import { PHOTOS, photoSrc, photoSrcSet } from "../lib/photos";

const WORDS = [
  {
    term: "Panji",
    detail:
      "A family's genealogical record, written and kept by hand across generations.",
  },
  {
    term: "Panjikar",
    detail:
      "The hereditary genealogist who keeps the panji, reads it, and certifies what it says.",
  },
  {
    term: "Gachhi",
    detail:
      "The mango orchard at Saurath where families met the panjikars in person.",
  },
  {
    term: "Mela",
    detail:
      "The annual gathering at Saurath, held in the month of Ashadh, when families consult the records.",
  },
  {
    term: "Sapinda",
    detail:
      "A relationship through a shared ancestor. The panji is read partly to rule out a sapinda match.",
  },
];

const VERIFY = [
  {
    title: "Both family lines",
    body: "The candidate's paternal and maternal lines are recorded and checked against the family's existing panji.",
  },
  {
    title: "Gotra and mool gram",
    body: "The family's gotra and original village are confirmed by the panjikar, not simply self-declared.",
  },
  {
    title: "The dowry-free condition",
    body: "Both families affirm, in their own words, that no dowry or financial demand is part of the marriage.",
  },
];

const REFUSE = [
  "Public profiles, search, likes, or direct messaging.",
  "Any dowry, gift, vehicle, or cash expectation.",
  "Commercial matchmaking fees or sponsored placements.",
  "An introduction made without a panjikar's review.",
];

const JOIN = [
  {
    title: "Ask for an invitation",
    body: "A family already registered with Sabha Gachhi can propose yours. The panjikar then contacts you directly.",
  },
  {
    title: "Open the record",
    body: "You provide the gotra, mool gram, and the names of the paternal and maternal lines you can trace.",
  },
  {
    title: "Wait for the review",
    body: "A panjikar checks the details. You will hear back with either a question, a clear record, or a refusal.",
  },
];

export default function AboutPage() {
  return (
    <main>
      <section className="page-intro">
        <div className="shell">
          <div className="page-hero-grid">
            <div>
              <p className="rail-label">The charter</p>
              <h1 className="display">A record, not a marketplace.</h1>
              <p className="lede">
                Sabha Gachhi is a private, non-profit matrimony service for
                Maithil families. It exists to make the panji tradition usable
                today, without turning a family's history into a product.
              </p>
            </div>
            <PhotoFrame
              src={photoSrc(PHOTOS.bride)}
              srcSet={photoSrcSet(PHOTOS.bride)}
              alt={PHOTOS.bride.alt}
              width={PHOTOS.bride.width}
              height={PHOTOS.bride.height}
              aspectRatio="3 / 4"
              sizes="(max-width: 900px) 100vw, 32vw"
            />
          </div>
        </div>
      </section>

      <section className="band rule-top">
        <div className="shell">
          <div className="charter-grid">
            <aside className="charter-rail" aria-label="On this page">
              <a href="#what-this-is">What this is</a>
              <a href="#words">The words</a>
              <a href="#what-we-verify">What we verify</a>
              <a href="#what-we-refuse">What we refuse</a>
              <a href="#how-to-join">How to join</a>
              <a href="#the-photographs">The photographs</a>
            </aside>

            <div>
              <section id="what-this-is" className="charter-section">
                <h2 className="heading">What this is</h2>
                <div className="prose">
                  <p>
                    It is not a dating service. There are no profiles to browse,
                    no swiping, and no way to contact a family directly. A
                    panjikar decides whether an introduction is appropriate,
                    and both families are free to stop at any point.
                  </p>
                  <p>
                    It is also not a substitute for the Saurath Mela. The mela
                    is a place and a custom. Sabha Gachhi is a small, private
                    service for families who cannot always travel there, and for
                    the panjikars who keep the records.
                  </p>
                </div>
              </section>

              <section id="words" className="charter-section">
                <h2 className="heading">The words</h2>
                <dl className="definition-list">
                  {WORDS.map((word) => (
                    <div key={word.term}>
                      <dt>{word.term}</dt>
                      <dd>{word.detail}</dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section id="what-we-verify" className="charter-section">
                <h2 className="heading">What we verify</h2>
                <ol className="page-list">
                  {VERIFY.map((item, index) => (
                    <li key={item.title}>
                      <span className="page-list__index">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <h3>{item.title}</h3>
                        <p>{item.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              <section id="what-we-refuse" className="charter-section">
                <h2 className="heading">What we refuse</h2>
                <ul className="refusal-inline">
                  {REFUSE.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>

              <section id="how-to-join" className="charter-section">
                <h2 className="heading">How to join</h2>
                <ol className="page-list">
                  {JOIN.map((item, index) => (
                    <li key={item.title}>
                      <span className="page-list__index">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <h3>{item.title}</h3>
                        <p>{item.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="hero-actions">
                  <Link to="/register" className="btn-primary">
                    Request an invitation
                  </Link>
                  <Link to="/mela" className="btn-outline">
                    About the Mela
                  </Link>
                </div>
              </section>

              <section id="the-photographs" className="charter-section">
                <h2 className="heading">The photographs</h2>
                <div className="prose">
                  <p>
                    The photographs on this site show the Janaki Mandir at
                    Janakpur and Maithil wedding customs. They are not pictures
                    of Saurath or of any family registered here.
                  </p>
                </div>
                <PhotoFrame
                  className="section-media"
                  src={photoSrc(PHOTOS.janakiMandir)}
                  srcSet={photoSrcSet(PHOTOS.janakiMandir)}
                  alt={PHOTOS.janakiMandir.alt}
                  width={PHOTOS.janakiMandir.width}
                  height={PHOTOS.janakiMandir.height}
                  aspectRatio="16 / 9"
                  sizes="(max-width: 1200px) 100vw, 860px"
                />
              </section>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
