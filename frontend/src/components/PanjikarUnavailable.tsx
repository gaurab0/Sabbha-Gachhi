import { Link } from "react-router-dom";

/**
 * Production fallback for the panjikar desk.
 *
 * The workspace currently renders local demonstration records only. Rather
 * than presenting fake families as live work, a normal production build shows
 * this honest placeholder until the desk is wired to the API. Preview builds
 * (`VITE_DEMO_MODE=true`) still load the full demo workspace.
 */
export default function PanjikarUnavailable() {
  return (
    <main className="column column--narrow page-section">
      <p className="eyebrow eyebrow--left">Panjikar workspace</p>
      <h1 className="m-0 mb-4 text-section leading-[1.1] text-primary text-balance">
        The desk is not connected in this build.
      </h1>
      <p className="m-0 mb-8 max-w-[48ch] text-body leading-relaxed text-text/80">
        Live panji records are not wired to this frontend yet. Demonstration
        records are kept out of production deployments so no family is shown
        placeholder work as if it were real.
      </p>
      <Link to="/" className="btn-primary">
        Back to home
      </Link>
    </main>
  );
}
