import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="page-section">
      <div className="column column--narrow">
        <p className="eyebrow eyebrow--left">Error 404</p>
        <p
          aria-hidden="true"
          className="m-0 mb-4 font-serif text-[clamp(4.5rem,13vw,7.5rem)] font-normal leading-[0.82] text-primary/60">
          404
        </p>
        <h1 className="m-0 mb-4 text-section leading-[1.1] text-primary text-balance">
          This page is not in the panji.
        </h1>
        <p className="m-0 mb-8 max-w-[46ch] text-body leading-relaxed text-text/80">
          The address may be mistyped, or the page may have moved. These are
          the places most families start from.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link to="/" className="btn-primary">
            Back to home
          </Link>
          <Link to="/status-check" className="btn-outline">
            Registration status
          </Link>
          <Link to="/mela" className="btn-outline">
            Saurath Mela
          </Link>
        </div>
        <p className="m-0 mt-10 border-t border-border pt-5 font-sans text-caption text-text/72">
          Looking for something particular?{" "}
          <Link to="/concern" className="text-link">
            Report a concern
          </Link>{" "}
          and a member of the Sabha will follow up.
        </p>
      </div>
    </main>
  );
}
