import { Link } from "react-router-dom";
import { PhotoFrame } from "../PhotoFrame";
import { PHOTOS, photoSrc, photoSrcSet } from "../../lib/photos";

export function Hero() {
  return (
    <section className="landing-hero">
      <div className="shell">
        <div className="hero-grid">
          <div className="hero-copy hero-enter">
            <p className="rail-label">Saurath, Mithila</p>
            <h1 className="display">The record comes before the match.</h1>
            <p className="lede">
              Sabha Gachhi is a private, non-profit matrimony service for Maithil
              families. A panjikar reads both family records before any
              introduction is made.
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
              aspectRatio="4 / 3"
              sizes="(max-width: 900px) 100vw, 44vw"
              priority
            />
            <PhotoFrame
              className="hero-media__square"
              src={photoSrc(PHOTOS.couple)}
              srcSet={photoSrcSet(PHOTOS.couple)}
              alt={PHOTOS.couple.alt}
              width={PHOTOS.couple.width}
              height={PHOTOS.couple.height}
              aspectRatio="1 / 1"
              sizes="(max-width: 900px) 78vw, 34vw"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
