import { Link } from "react-router-dom";
import { PhotoFrame } from "../PhotoFrame";
import { PHOTOS, photoSrc, photoSrcSet } from "../../lib/photos";

export function Hero() {
  return (
    <section className="landing-hero">
      <div className="wrap shell">
        <div className="hero-text">
        <p className="locator">
          <span>Saurath</span>
          <span>Madhubani district</span>
          <span>Ashadh</span>
        </p>

        <div className="hero-grid">
          <div className="hero-copy">
            <h1 className="display">
              In Saurath, a matrimony record is read first.
            </h1>
            <p className="lede">
              Every Ashadh, in Saurath, a panjikar reads both family records
              before any introduction is made. The service is private,
              non-profit, and invitation only.
            </p>
            <div className="hero-actions">
              <Link to="/register" className="btn-primary">
                Request an invitation
              </Link>
              <Link to="/about" className="btn-outline">
                Read the charter
              </Link>
            </div>
            <ul className="hero-facts">
              <li>Invitation only</li>
              <li>Dowry-free</li>
              <li>Lineage verified</li>
            </ul>
          </div>

          <div className="hero-media">
            <PhotoFrame
              src={photoSrc(PHOTOS.janakiMandir)}
              srcSet={photoSrcSet(PHOTOS.janakiMandir)}
              alt={PHOTOS.janakiMandir.alt}
              width={PHOTOS.janakiMandir.width}
              height={PHOTOS.janakiMandir.height}
              aspectRatio="auto"
              sizes="(max-width: 640px) 480px, 1080px"
              objectPosition="center 42%"
              priority
            />
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
