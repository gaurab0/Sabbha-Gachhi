import { Link } from "react-router-dom";
import { PhotoFrame } from "../PhotoFrame";
import { PHOTOS, photoSrc, photoSrcSet } from "../../lib/photos";
import { useStartRegistration } from "../../lib/startRegistration";

export function Hero() {
  const startHref = useStartRegistration();

  return (
    <section className="home-hero" data-enter>
      <div className="wrap shell">
        <div className="hero-text">
        <div className="home-hero__copy">
          <p className="kicker">Saurath · Madhubani · Ashadh</p>
          <h1>A family panji, opened for one purpose.</h1>
          <p className="home-lede">
            Sabha Gachhi is an invitation-only matrimony service for Maithil
            families. A panjikar in Saurath reads both panjis before either
            family is introduced.
          </p>
          <div className="home-actions">
            <Link to={startHref} className="btn-primary">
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
              src={photoSrc(PHOTOS.haldiFamily)}
              srcSet={photoSrcSet(PHOTOS.haldiFamily)}
              alt={PHOTOS.haldiFamily.alt}
              width={PHOTOS.haldiFamily.width}
              height={PHOTOS.haldiFamily.height}
              aspectRatio="4 / 5"
              sizes="(max-width: 640px) 768px, 1080px"
              objectPosition="center 30%"
              priority
            />
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
