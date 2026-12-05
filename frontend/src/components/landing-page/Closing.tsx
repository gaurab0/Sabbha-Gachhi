import { Link } from "react-router-dom";
import { PhotoFrame } from "../PhotoFrame";
import { PHOTOS, photoSrc, photoSrcSet } from "../../lib/photos";

export function Closing() {
  return (
    <section className="home-closing">
      <div className="wrap shell home-closing__inner">
        <div className="home-closing__copy">
          <p className="kicker">05 · Begin</p>
          <h2>Ask your family to open the record.</h2>
          <p className="home-lede">
            Registrations begin by invitation. A panjikar will ask for the panji
            before anything else, and either family may stop at any point.
          </p>
          <div className="home-actions">
            <Link to="/register" className="btn-primary">
              Start your registration
            </Link>
            <Link to="/status-check" className="btn-outline">
              Check a registration
            </Link>
          </div>
        </div>

        <div className="home-closing__photo">
          <PhotoFrame
            src={photoSrc(PHOTOS.couple)}
            srcSet={photoSrcSet(PHOTOS.couple)}
            alt={PHOTOS.couple.alt}
            width={PHOTOS.couple.width}
            height={PHOTOS.couple.height}
            aspectRatio="5 / 4"
            sizes="(max-width: 900px) 100vw, 42vw"
          />
        </div>
      </div>
    </section>
  );
}
