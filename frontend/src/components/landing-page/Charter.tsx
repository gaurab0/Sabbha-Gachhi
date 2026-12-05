const RULES = [
  "No public profiles, search, likes, or direct messaging.",
  "No dowry, gift, vehicle, or cash expectation.",
  "No commercial matchmaking fees or sponsored placements.",
  "No introduction made without a panjikar's review.",
];

export function Charter() {
  return (
    <section className="charter-band">
      <div className="wrap shell charter-band__inner">
        <div className="charter-band__copy">
          <p className="kicker">04 · The charter</p>
          <blockquote>
            We are not a dating service. We are a family record, open for one
            purpose.
          </blockquote>
          <p className="charter-band__note">
            The rules are short. They are also the point. A registration can be
            refused at any step, by either family, without a reason given to the
            other side.
          </p>
        </div>

        <ul className="charter-band__rules">
          {RULES.map((rule, index) => (
            <li key={rule}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              {rule}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
