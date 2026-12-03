import { Link } from "react-router-dom";

export function Cta() {
  return (
    <section className="bg-primary">
      <div className="column column--narrow page-section text-center">
        <p className="m-0 mb-4 font-sans text-eyebrow font-semibold uppercase tracking-[0.18em] text-bg/65">
          Invitation-only &middot; No fees &middot; No public profiles
        </p>
        <h2 className="m-0 mb-4 text-section leading-[1.12] text-bg">
          Continuing Lineage with Dignity
        </h2>
        <p className="m-0 mb-8 text-body leading-relaxed text-bg/80">
          If your family upholds the dowry-free tradition and holds verified
          panji roots, request an introduction through a verified community
          sponsor.
        </p>
        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link to="/request-invite" className="btn-light max-sm:w-full">
            Request an invitation
          </Link>
          <Link
            to="/status-check"
            className="inline-flex min-h-11 items-center justify-center font-sans text-caption font-semibold text-bg/85 underline decoration-bg/40 underline-offset-4 transition-colors hover:text-bg hover:decoration-bg">
            Already registered? Check your status
          </Link>
        </div>
      </div>
    </section>
  );
}
