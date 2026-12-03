import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { PhotoFrame } from "./PhotoFrame";
import { PHOTOS, photoSrc, photoSrcSet } from "../lib/photos";

const trustPoints = [
  "Invitation-led — no public profiles",
  "Panji-verified — checked by a panjikar",
  "Dowry-free — affirmed by every family",
];

/**
 * Split-screen auth shell: an editorial panel on the left, the form on the
 * right. Below 900px the panel is dropped and the form becomes the whole
 * screen, with its own compact brand line.
 */
export function AuthSplit({ children }: { children: ReactNode }) {
  return (
    <div className="auth-split">
      <aside className="auth-split__aside">
        <div>
          <Link to="/" className="auth-split__brand">
            <em>Sabha Gachhi</em>
          </Link>
          <p className="auth-split__kicker">Saurath Sabha Gachhi Panji Tradition</p>
        </div>

        <PhotoFrame
          src={photoSrc(PHOTOS.saptapadi)}
          srcSet={photoSrcSet(PHOTOS.saptapadi)}
          alt={PHOTOS.saptapadi.alt}
          width={PHOTOS.saptapadi.width}
          height={PHOTOS.saptapadi.height}
          aspectRatio="4/5"
          sizes="(max-width: 900px) 0px, 40vw"
          objectPosition="center 55%"
          className="auth-split__photo mx-auto"
          caption="Seven steps, one vow — the saptapadi."
        />

        <div className="auth-split__foot">
          <p className="auth-split__quote">
            &ldquo;The record is old. The introductions are careful.&rdquo;
          </p>
          <ul className="auth-split__trust">
            {trustPoints.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
      </aside>

      <main className="auth-split__panel">
        <Link to="/" className="auth-shell__back">
          <span aria-hidden="true">←</span>
          <span>Back to home</span>
        </Link>

        <div className="auth-split__mobile-brand">
          <div className="auth-shell__mark" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3c-1.5 3-4.5 6-4.5 9a4.5 4.5 0 0 0 9 0c0-3-3-6-4.5-9z" />
            </svg>
          </div>
          <div>
            <p className="auth-shell__kicker">Saurath Sabha Gachhi</p>
            <p className="auth-shell__subtle">Dignified, dowry-free introductions</p>
          </div>
        </div>

        <div className="auth-split__form">{children}</div>
      </main>
    </div>
  );
}
