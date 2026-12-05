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
    <section className="home-record">
      <div className="wrap shell home-record__inner">
        <div className="home-record__copy">
          <p className="kicker">02 · The record</p>
          <h2>The panji decides which families meet.</h2>
          <p className="home-lede">
            Photographs and degrees say very little about a family line. The
            panjikar reads the fields below before either family is asked to
            meet.
          </p>

          <dl className="record-fields">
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

          <p className="record-note">
            Saurath was where that reading happened for generations, under the
            trees each Ashadh. The panji is still kept by hand today.
          </p>
        </div>

        <div className="home-record__photo">
          <PhotoFrame
            src={photoSrc(PHOTOS.bride)}
            srcSet={photoSrcSet(PHOTOS.bride)}
            alt={PHOTOS.bride.alt}
            width={PHOTOS.bride.width}
            height={PHOTOS.bride.height}
            aspectRatio="4 / 5"
            objectPosition="center 30%"
            sizes="(max-width: 900px) 100vw, 46vw"
            priority
          />
        </div>
      </div>
    </section>
  );
}
