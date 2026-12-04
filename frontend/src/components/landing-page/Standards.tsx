import { PhotoFrame } from "../PhotoFrame";
import { PHOTOS, photoSrc, photoSrcSet } from "../../lib/photos";

const REFUSALS = [
  {
    title: "No public profiles",
    body: "There is nothing to search, like, or message. A family is seen only when a panjikar proposes an introduction.",
  },
  {
    title: "No dowry, in any form",
    body: "A registration is refused if either family expects money, goods, or a vehicle. This is not negotiable.",
  },
  {
    title: "No advertising",
    body: "No commercial matchmaking fees, no sponsored profiles, and no sale of family data to anyone.",
  },
  {
    title: "No shortcuts past the panji",
    body: "A good photograph and a long list of degrees do not replace a verified record. The record is checked first.",
  },
];

export function Standards() {
  return (
    <section id="standards" className="band band--dark">
      <div className="shell">
        <div className="refusal-grid">
          <div>
            <p className="rail-label rail-label--light">
              <span className="rail-number">03</span> What we refuse
            </p>
            <h2 className="heading">The rules are short. They are also the point.</h2>
            <ol className="refusal-list">
              {REFUSALS.map((item, index) => (
                <li key={item.title} className="refusal-row">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="refusal-media">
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
      </div>
    </section>
  );
}
