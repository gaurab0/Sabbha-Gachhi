import { useState } from "react";
import { PageHero } from "./PageHero";

const supportPoints = [
  {
    title: "Support the panjikars",
    description:
      "Your support helps sustain the careful work of maintaining, reviewing, and preserving family lineage records.",
  },
  {
    title: "Keep registration free",
    description:
      "Families should be able to seek guidance without turning registration into a commercial service.",
  },
  {
    title: "Preserve the tradition",
    description:
      "Support helps carry the knowledge and practices surrounding the panji tradition into the future.",
  },
];

const contributionOptions = ["₹500", "₹1,000", "₹2,500", "₹5,000"];

export default function SupportPage() {
  const [amount, setAmount] = useState("");
  const [customAmount, setCustomAmount] = useState("");
  const [notice, setNotice] = useState(false);
  const chosen = customAmount.trim()
    ? `₹${customAmount.trim().replace(/^₹/, "")}`
    : amount;

  return (
    <main>
      <PageHero
        eyebrow="Support Sabha Gachhi"
        title="Help keep this work free for families."
        lead="Sabha Gachhi exists to support families seeking guidance through the panji tradition. Contributions help sustain the people and work behind that service, without turning it into a commercial platform."
        photo="havan"
        caption="Care passed on — the work behind every record."
        priority
        actions={
          <a href="#contribute" className="btn-primary">
            Make a contribution
          </a>
        }
      />

      <section className="border-t border-border">
        <div className="column page-section">
          <div className="section-header">
            <p className="eyebrow eyebrow--left">Why support matters</p>
            <h2 className="text-section m-0 leading-tight">
              Quiet work keeps a tradition alive
            </h2>
          </div>
          <div className="max-w-[42rem] space-y-5 text-body leading-relaxed text-text/80">
            <p>
              Behind every registration and lineage review is careful human
              work. Panjikars preserve family records, review genealogical
              information, and help families understand what has been
              recorded across generations.
            </p>
            <p>
              Donations help cover the ordinary costs of this work and allow
              families to use Sabha Gachhi without registration fees or
              commercial matchmaking charges.
            </p>
            <p>
              There is no campaign target here. If you wish to contribute,
              you may give what is comfortable for your family.
            </p>
          </div>
          <div className="quote-block mt-10 max-w-[42rem]">
            <p className="text-heading text-primary mb-3">
              “A tradition survives when its knowledge is cared for and passed
              on.”
            </p>
            <p className="text-body leading-relaxed text-text/80">
              Your support helps make that care possible.
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="column page-section">
          <div className="section-header">
            <p className="eyebrow eyebrow--left">Where it goes</p>
            <h2 className="text-section m-0">Supporting the people behind the work</h2>
          </div>
          <ol className="m-0 flex list-none flex-col gap-7 p-0">
            {supportPoints.map((point, i) => (
              <li key={point.title} className="flex items-start gap-5">
                <span className="step-number">{i + 1}</span>
                <div>
                  <h3 className="mb-1 text-subheading font-semibold">{point.title}</h3>
                  <p className="text-body leading-relaxed text-text/80">
                    {point.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="contribute" className="border-t border-border">
        <div className="column page-section">
          <div className="card max-w-[42rem]">
            <p className="eyebrow eyebrow--left">Make a contribution</p>
            <h2 className="text-section m-0 mb-4">Give what feels appropriate</h2>
            <p className="mb-8 text-body leading-relaxed text-text/80">
              This is a simple demonstration of the donation interface.
              Payment processing is intentionally not connected in this
              frontend-only implementation.
            </p>
            <p className="label">Suggested contribution</p>
            <div
              className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4"
              role="group"
              aria-label="Suggested contribution">
              {contributionOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  className="btn-outline w-full"
                  aria-pressed={amount === option}
                  onClick={() => {
                    setAmount(option);
                    setCustomAmount("");
                    setNotice(false);
                  }}>
                  {option}
                </button>
              ))}
            </div>
            <div className="field">
              <label htmlFor="customAmount" className="label">
                Or enter another amount
              </label>
              <input
                id="customAmount"
                type="number"
                min="1"
                inputMode="numeric"
                placeholder="Amount in rupees"
                className="input"
                value={customAmount}
                onChange={(event) => {
                  setCustomAmount(event.target.value);
                  setAmount("");
                  setNotice(false);
                }}
              />
            </div>
            <button
              type="button"
              className="btn-primary"
              disabled={!chosen}
              onClick={() => setNotice(true)}>
              {chosen ? `Continue with ${chosen}` : "Choose an amount to continue"}
            </button>
            {notice && (
              <div className="alert alert--info mt-6" role="status">
                <p className="m-0 text-body leading-relaxed text-text/80">
                  Nothing has been charged: online contributions are not
                  connected in this preview. The chosen amount is not stored or
                  sent anywhere.
                </p>
              </div>
            )}
            <p className="field-hint mt-4">
              No payment is processed in this frontend demonstration.
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="column page-section">
          <h2 className="text-section m-0 max-w-[42rem] leading-tight">
            Thank you for helping this remain a service to families, rather
            than a business built around them.
          </h2>
        </div>
      </section>
    </main>
  );
}
