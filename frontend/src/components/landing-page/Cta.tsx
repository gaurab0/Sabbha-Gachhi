import { Link } from "react-router-dom";
import { PhotoFrame } from "../PhotoFrame";
import { PHOTOS, photoSrc, photoSrcSet } from "../../lib/photos";

export function Cta() {
  return (
    <section className="closing-band">
      <div className="shell">
        <div className="closing-grid">
          <div className="closing-copy">
            <p className="rail-label">
              <span className="rail-number">04</span> Begin
            </p>
            <h2 className="heading">Ask your family to open the record.</h2>
            <p className="lede">
              Registrations begin by invitation. A panjikar will ask for the
              panji before anything else, and either family may stop at any
              point.
            </p>
            <div className="hero-actions">
              <Link to="/register" className="btn-primary">
                Request an invitation
              </Link>
              <Link to="/status-check" className="btn-outline">
                Check a registration
              </Link>
            </div>
          </div>
          <div className="closing-media">
            <PhotoFrame
              src={photoSrc(PHOTOS.haldiRitual)}
              srcSet={photoSrcSet(PHOTOS.haldiRitual)}
              alt={PHOTOS.haldiRitual.alt}
              width={PHOTOS.haldiRitual.width}
              height={PHOTOS.haldiRitual.height}
              aspectRatio="4 / 3"
              sizes="(max-width: 900px) 100vw, 46vw"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
