import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { PHOTOS, photoSrc, photoSrcSet } from "../lib/photos";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="auth-shell">
      <aside className="auth-brand">
        <div className="auth-brand__bar">
          <Link to="/" className="brand">
            <img src="/images/logo-128.png" alt="" width={40} height={40} />
            <span className="brand__word">Sabha Gachhi</span>
          </Link>
          <p className="auth-brand__locator">Saurath · Madhubani district</p>
        </div>

        <div className="auth-brand__photo">
          <img
            src={photoSrc(PHOTOS.janakiMandir)}
            srcSet={photoSrcSet(PHOTOS.janakiMandir)}
            sizes="(max-width: 1024px) 100vw, 45vw"
            alt={PHOTOS.janakiMandir.alt}
            width={PHOTOS.janakiMandir.width}
            height={PHOTOS.janakiMandir.height}
            loading="eager"
            decoding="sync"
          />
        </div>

        <div className="auth-brand__body">
          <p className="auth-brand__quote">
            A family record, opened for one purpose.
          </p>
          <p className="auth-brand__meta">Private. Non-profit. Dowry-free.</p>
        </div>
      </aside>

      <main className="auth-panel">
        <div className="auth-card">{children}</div>
      </main>
    </div>
  );
}
