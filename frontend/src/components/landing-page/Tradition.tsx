import { PhotoFrame } from "../PhotoFrame";
import { PHOTOS, photoSrc, photoSrcSet } from "../../lib/photos";

const FAQ = [
  {
    term: "The Sabha",
    detail:
      "The historic gathering of Maithil families at Saurath, where matches were arranged with the community's knowledge and consent.",
  },
  {
    term: "The panji",
    detail:
      "A family's genealogical record, kept across generations by hereditary panjikars and checked before a marriage is considered.",
  },
  {
    term: "The gachhi",
    detail:
      "The mango orchard at Saurath where families met the panjikars face to face, with the record open between them.",
  },
];

export function Tradition() {
  return (
    <section id="tradition" className="band rule-top">
      <div className="shell">
        <div className="editorial">
          <div className="rail">
            <p className="rail-label">
              <span className="rail-number">01</span> The tradition
            </p>
          </div>
          <div className="main-col">
            <h2 className="heading">Before there were profiles, there were panjis.</h2>
            <div className="prose-two">
              <p>
                Every Maithil family keeps its story in the panji: a handwritten
                register maintained by hereditary genealogists. Before a
                marriage, the record is read. Which line is unbroken. Which
                branch may join which.
              </p>
              <p>
                Saurath was where that reading became a gathering. Families came
                to the gachhi, met the panjikars in person, and settled questions
                of lineage that could not be settled by a photograph or a form.
              </p>
            </div>
          </div>
          <aside className="side-col">
            <dl className="side-facts">
              {FAQ.map((item) => (
                <div key={item.term}>
                  <dt>{item.term}</dt>
                  <dd>{item.detail}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>

        <PhotoFrame
          className="band-media"
          src={photoSrc(PHOTOS.saurathWide)}
          srcSet={photoSrcSet(PHOTOS.saurathWide)}
          alt={PHOTOS.saurathWide.alt}
          width={PHOTOS.saurathWide.width}
          height={PHOTOS.saurathWide.height}
          aspectRatio="2.35 / 1"
          sizes="(max-width: 1320px) 100vw, 1320px"
        />
      </div>
    </section>
  );
}
