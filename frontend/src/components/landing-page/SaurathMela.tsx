import { Link } from "react-router-dom";

const melaFacts = [
  {
    term: "Place",
    detail: "Saurath Sabha Gachhi, Madhubani, Bihar",
  },
  {
    term: "Season",
    detail:
      "Held annually during Ashadh — the dates follow the Hindu calendar, so they vary each year",
  },
  {
    term: "Attendance",
    detail:
      "Families attend together in person; no online registration is required to visit the mela",
  },
];

export function SaurathMela() {
  return (
    <section id="mela" className="border-t border-border bg-surface">
      <div className="column column--wide page-section">
        <div className="grid gap-10 md:grid-cols-[0.95fr_1.05fr] md:gap-16 lg:gap-24">
          <div>
            <p className="eyebrow eyebrow--left">§ 02 — The Gathering</p>
            <h2 className="m-0 mb-5 text-section leading-[1.12] text-balance">
              The gathering beneath the gachhi
            </h2>
            <p className="m-0 mb-8 max-w-[34rem] text-body leading-relaxed text-text/80">
              Each Ashadh, Maithil families travel to Saurath to meet the
              panjikars face to face, with the panji open before them. This
              platform does not replace that gathering — it keeps its record
              with the same care.
            </p>
            <Link to="/mela" className="btn-outline">
              Plan a visit to the Mela
            </Link>
          </div>

          <dl className="m-0 self-start border-t border-border">
            {melaFacts.map((fact, i) => (
              <div
                key={fact.term}
                className="grid grid-cols-1 gap-2 border-b border-border py-6 sm:grid-cols-[7rem_1fr] sm:gap-8 sm:py-7">
                <dt className="flex items-baseline gap-2.5 font-sans text-eyebrow font-semibold uppercase leading-relaxed tracking-[0.12em] text-text/70">
                  <span
                    aria-hidden="true"
                    className="ledger-num font-serif text-[1.05rem] font-normal leading-none tracking-normal text-primary/80">
                    0{i + 1}
                  </span>
                  {fact.term}
                </dt>
                <dd className="m-0 text-body leading-relaxed text-text/80">
                  {fact.detail}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
