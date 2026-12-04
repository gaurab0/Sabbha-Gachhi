import { PhotoFrame } from "../PhotoFrame";
import { PHOTOS, photoSrc, photoSrcSet } from "../../lib/photos";

const STEPS = [
  {
    title: "An invitation",
    body: "A family already inside the circle proposes another. There is no open directory to browse and no profile to message.",
  },
  {
    title: "The panji",
    body: "A panjikar reads both records: mool, gotra, and the paternal and maternal lines. A close sapinda relation ends the proposal there.",
  },
  {
    title: "The introduction",
    body: "If the records are clear and both families accept the dowry-free condition, the panjikar puts them in touch.",
  },
  {
    title: "The decision",
    body: "The families meet. Either side may decline without giving a reason, and nothing is shared beyond the panjikar.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="band rule-top">
      <div className="shell">
        <div className="method-grid">
          <div>
            <p className="rail-label">
              <span className="rail-number">02</span> How it works
            </p>
            <h2 className="heading">Four steps, and no shortcuts.</h2>
            <ol className="method-list">
              {STEPS.map((step, index) => (
                <li key={step.title} className="method-row">
                  <span className="method-row__index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="method-sticky">
            <PhotoFrame
              src={photoSrc(PHOTOS.haldiFamily)}
              srcSet={photoSrcSet(PHOTOS.haldiFamily)}
              alt={PHOTOS.haldiFamily.alt}
              width={PHOTOS.haldiFamily.width}
              height={PHOTOS.haldiFamily.height}
              aspectRatio="3 / 4"
              sizes="(max-width: 900px) 100vw, 30vw"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
