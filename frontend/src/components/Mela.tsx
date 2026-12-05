import { Link } from "react-router-dom";
import { useStartRegistration } from "../lib/startRegistration";
import { PhotoFrame } from "./PhotoFrame";
import { PHOTOS, photoSrc, photoSrcSet } from "../lib/photos";

const ESSENTIALS = [
  {
    label: "What",
    value:
      "An annual gathering of Maithil families around the panji, held at Saurath Sabha Gachhi in Madhubani district, Bihar.",
  },
  {
    label: "When",
    value:
      "Traditionally during the Hindu month of Ashadh. The exact dates shift with the calendar each year.",
  },
  {
    label: "Who",
    value:
      "Families and their panjikars. There is no need to register online before attending in person.",
  },
  {
    label: "Cost",
    value:
      "There is no entry fee. Sabha Gachhi does not sell anything at the mela.",
  },
];

const EXPECT = [
  "Come with your family if that is your custom. Decisions are usually made together.",
  "Bring the details you already know: gotra, mool gram, and the names of the paternal and maternal lines.",
  "Speak to the panjikar who keeps your family's record. If you do not know who that is, ask at the gathering.",
  "Take your time. The mela is busy, but no family is expected to decide on the spot.",
];

export default function SaurathMelaPage() {
  const startHref = useStartRegistration();

  return (
    <div>
      <section className="page-intro">
        <div className="wrap shell">
          <div className="mela-heading">
            <div>
              <p className="rail-label">Saurath, Madhubani</p>
              <h1 className="display">The Saurath Mela</h1>
            </div>
            <p className="mela-month">Ashadh</p>
          </div>
          <p className="lede">
            Once a year, Maithil families gather at Saurath to meet the
            panjikars, open the records, and continue a custom that predates
            the matrimony platform.
          </p>
        </div>
      </section>

      <div className="wrap shell">
        <PhotoFrame
          src={photoSrc(PHOTOS.saurathWide)}
          srcSet={photoSrcSet(PHOTOS.saurathWide)}
          alt={PHOTOS.saurathWide.alt}
          width={PHOTOS.saurathWide.width}
          height={PHOTOS.saurathWide.height}
          aspectRatio="2.35 / 1"
          sizes="(max-width: 1320px) 100vw, 1320px"
        />
      </div>

      <section className="band rule-top">
        <div className="wrap shell">
          <div className="editorial">
            <div className="rail">
              <p className="rail-label">
                <span className="rail-number">01</span> The gathering
              </p>
            </div>
            <div className="main-col">
              <h2 className="heading">A place to sit with a panjikar.</h2>
              <div className="prose">
                <p>
                  Saurath, near Madhubani, has long been associated with the
                  Sabha Gachhi gathering. Families come to consult the
                  panjikars and to discuss lineage and marriage in the manner
                  their own families have followed.
                </p>
                <p>
                  Families sit with a panjikar, open a record, and ask
                  questions. For many, it is the one time in the year they meet
                  relatives and neighbours from other villages.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="band rule-top">
        <div className="wrap shell">
          <div className="editorial">
            <div className="rail">
              <p className="rail-label">
                <span className="rail-number">02</span> Essentials
              </p>
            </div>
            <div className="main-col">
              <h2 className="heading">Before you go.</h2>
              <dl className="definition-list">
                {ESSENTIALS.map((item) => (
                  <div key={item.label}>
                    <dt>{item.label}</dt>
                    <dd>{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className="band rule-top">
        <div className="wrap shell">
          <div className="editorial">
            <div className="rail">
              <p className="rail-label">
                <span className="rail-number">03</span> At the mela
              </p>
            </div>
            <div className="main-col">
              <h2 className="heading">Slowly, and in person.</h2>
              <ol className="page-list">
                {EXPECT.map((item, index) => (
                  <li key={item}>
                    <span className="page-list__index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <p>{item}</p>
                  </li>
                ))}
              </ol>
              <div className="hero-actions">
                <Link to="/about" className="btn-outline">
                  Read the charter
                </Link>
                <Link to={startHref} className="btn-primary">
                  Start your registration
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
