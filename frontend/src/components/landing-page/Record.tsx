import { PhotoFrame } from "../PhotoFrame";
import { PHOTOS, photoSrc, photoSrcSet } from "../../lib/photos";

const FIELDS = [
  {
    term: "Mool",
    detail: "The original village of the paternal line, kept in the family's own record.",
  },
  {
    term: "Gotra",
    detail: "The family's gotra, confirmed by the panjikar rather than self-declared.",
  },
  {
    term: "Paternal line",
    detail: "The names and villages that trace the father's side back through the panji.",
  },
  {
    term: "Maternal line",
    detail: "The mother's side, read with the same care and against the same record.",
  },
  {
    term: "Sapinda",
    detail: "A shared ancestor close enough to rule the match out. The record is read to find it.",
  },
];

export function Record() {
  return (
    <section id="record" className="record-section">
      <div className="wrap shell record-wrap">
        <div className="record-grid">
          <div className="record-intro">
            <p className="rail-label">
              <span className="rail-number">02</span> The record
            </p>
            <h2 className="heading">The panji is the record.</h2>
            <p className="lede">
              Photographs and degrees say very little about a family line. The
              panjikar reads the fields below before either family is asked to
              meet.
            </p>
            <p className="field-note">
              Saurath was where that reading happened for generations, under the
              trees each Ashadh. The panji is still kept by hand today.
            </p>
          </div>

          <dl className="record-table">
            {FIELDS.map((field, index) => (
              <div key={field.term}>
                <dt>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  {field.term}
                </dt>
                <dd>{field.detail}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="record-photo">
          <PhotoFrame
            src={photoSrc(PHOTOS.saurathWide)}
            srcSet={photoSrcSet(PHOTOS.saurathWide)}
            alt={PHOTOS.saurathWide.alt}
            width={PHOTOS.saurathWide.width}
            height={PHOTOS.saurathWide.height}
            aspectRatio="auto"
            sizes="(max-width: 900px) 100vw, 1280px"
            objectPosition="center 55%"
          />
        </div>
      </div>
    </section>
  );
}
