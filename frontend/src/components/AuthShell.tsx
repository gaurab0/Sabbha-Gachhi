import type { ReactNode } from "react";
import { Link } from "react-router-dom";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="auth-shell">
      <aside className="auth-brand">
        <Link to="/" className="brand">
          <img src="/images/logo-128.png" alt="" width={40} height={40} />
          <span className="brand__word">Sabha Gachhi</span>
        </Link>

        <div className="auth-brand__body">
          <p className="auth-brand__quote">
            A family record, opened for one purpose.
          </p>
          <p className="auth-brand__meta">
            Private. Non-profit. Dowry-free.
          </p>
        </div>

        <p className="auth-brand__meta">Saurath, Mithila</p>
      </aside>

      <main className="auth-panel">
        <div className="auth-card">{children}</div>
      </main>
    </div>
  );
}
