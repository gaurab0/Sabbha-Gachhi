import { Link } from "react-router-dom";
import { PhotoFrame } from "../PhotoFrame";
import { PHOTOS, photoSrc, photoSrcSet } from "../../lib/photos";

export function Hero() {
  return (
    <section className="home-hero">
      <div className="wrap shell home-hero__inner">
        <div className="home-hero__copy">
          <p className="kicker">Saurath · Madhubani · Ashadh</p>
          <h1>A family panji, opened for one purpose.</h1>
          <p className="home-lede">
            Sabha Gachhi is an invitation-only matrimony service for Maithil
            families. A panjikar in Saurath reads both panjis before either
            family is introduced.
          </p>
          <div className="home-actions">
            <Link to="/register" className="btn-primary">
              Start your registration
            </Link>
            <Link to="/about" className="btn-outline">
              Read the charter
            </Link>
          </div>
          <ul className="trust-row">
            <li>Invitation only</li>
            <li>Dowry-free</li>
            <li>Lineage verified</li>
          </ul>
        </div>

        <div className="home-hero__visual">
          <div className="home-hero__photo">
            <PhotoFrame
              src={photoSrc(PHOTOS.janakiMandir)}
              srcSet={photoSrcSet(PHOTOS.janakiMandir)}
              alt={PHOTOS.janakiMandir.alt}
              width={PHOTOS.janakiMandir.width}
              height={PHOTOS.janakiMandir.height}
              aspectRatio="4 / 5"
              sizes="(max-width: 640px) 768px, 1080px"
              objectPosition="center 42%"
              priority
            />
          </div>
          <div className="home-hero__inset">
            <PhotoFrame
              src={photoSrc(PHOTOS.haldiFamily)}
              srcSet={photoSrcSet(PHOTOS.haldiFamily)}
              alt={PHOTOS.haldiFamily.alt}
              width={PHOTOS.haldiFamily.width}
              height={PHOTOS.haldiFamily.height}
              aspectRatio="1 / 1"
              sizes="(max-width: 900px) 45vw, 20vw"
            />
          </div>
          <p className="home-hero__stamp">
            <span>The record is read</span>
            <span>before the families meet</span>
          </p>
        </div>
      </div>
    </section>
  );
}
