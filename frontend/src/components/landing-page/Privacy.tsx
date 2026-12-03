const discretionPoints = [
  "Zero searchable databases or publicly indexed candidate listings",
  "No commercial advertising, monetization, or third-party data broker sharing",
  "Strict non-profit governance overseen by respected community trustees",
  "Genealogy records guarded with the solemn discretion of traditional Panjikars",
];

export function Privacy() {
  return (
    <section id="privacy" className="border-t border-border">
      <div className="column column--wide page-section">
        <div className="grid gap-10 md:grid-cols-[0.9fr_1.1fr] md:gap-16 lg:gap-24">
          <div>
            <p className="eyebrow eyebrow--left">§ 05 — Transparency</p>
            <h2 className="m-0 mb-5 text-section leading-[1.12] text-balance">
              Absolute Discretion by Design
            </h2>
            <p className="m-0 max-w-[34rem] text-body leading-relaxed text-text/80">
              We recognize that family records and matrimonial inquiries require
              confidential stewardship. Our infrastructure is purpose-built to
              eliminate digital exposure.
            </p>
          </div>

          <ul className="m-0 grid list-none grid-cols-1 gap-x-10 gap-y-0 p-0 sm:grid-cols-2">
            {discretionPoints.map((item, i) => (
              <li
                key={item}
                className={`flex gap-4 ${
                  i === 0 ? "" : "border-t border-border py-5"
                } ${i === 1 ? "sm:border-t-0 sm:pt-0" : ""}`}>
                <span
                  aria-hidden="true"
                  className="ledger-num font-serif text-[1.1rem] leading-[1.5] text-primary/75">
                  0{i + 1}
                </span>
                <p className="m-0 text-body leading-relaxed text-text/80">
                  {item}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
