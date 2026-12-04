import { useState } from "react";
import { PhotoFrame } from "./PhotoFrame";
import { PHOTOS, photoSrc, photoSrcSet } from "../lib/photos";

const SUPPORT = [
  {
    title: "The panjikars",
    body: "The people who keep, read, and correct family records. This is skilled work, and it takes time.",
  },
  {
    title: "Free registration",
    body: "No family should have to pay a matchmaking fee to ask about its own lineage.",
  },
  {
    title: "The record itself",
    body: "Storage, transcription, and the careful checking of details that do not always agree.",
  },
];

const AMOUNTS = ["₹500", "₹1,000", "₹2,500", "₹5,000"];

export default function SupportPage() {
  const [amount, setAmount] = useState(AMOUNTS[1]);

  return (
    <div>
      <section className="page-intro">
        <div className="wrap shell">
          <div className="page-hero-grid">
            <div>
              <p className="rail-label">Support the work</p>
              <h1 className="display">Keep the record open.</h1>
              <p className="lede">
                Sabha Gachhi is non-profit. Contributions pay the people who
                keep the panjis and the ordinary costs of running the service.
                No family is charged to register.
              </p>
            </div>
            <PhotoFrame
              src={photoSrc(PHOTOS.haldiRitual)}
              srcSet={photoSrcSet(PHOTOS.haldiRitual)}
              alt={PHOTOS.haldiRitual.alt}
              width={PHOTOS.haldiRitual.width}
              height={PHOTOS.haldiRitual.height}
              aspectRatio="3 / 4"
              sizes="(max-width: 900px) 100vw, 32vw"
            />
          </div>
        </div>
      </section>

      <section className="band rule-top">
        <div className="wrap shell">
          <div className="editorial">
            <div className="rail">
              <p className="rail-label">
                <span className="rail-number">01</span> What it pays for
              </p>
            </div>
            <div className="main-col">
              <h2 className="heading">The work behind every record.</h2>
              <ol className="page-list">
                {SUPPORT.map((item, index) => (
                  <li key={item.title}>
                    <span className="page-list__index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <aside className="side-col">
              <p className="side-note">
                There is no campaign target. Give what is comfortable, or give
                nothing. Registration is not conditional on support.
              </p>
            </aside>
          </div>
        </div>
      </section>

      <section className="band rule-top" id="give">
        <div className="wrap shell">
          <div className="support-grid">
            <div>
              <p className="rail-label">
                <span className="rail-number">02</span> Make a contribution
              </p>
              <h2 className="heading">A plain ledger, not a checkout.</h2>
              <p className="prose">
                Choose an amount below, or enter another. Payment processing is
                intentionally not connected in this demonstration.
              </p>
            </div>

            <div className="support-panel">
              <div className="amount-list" role="group" aria-label="Suggested amount">
                {AMOUNTS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className="amount-row"
                    aria-pressed={amount === option}
                    onClick={() => setAmount(option)}
                  >
                    <span>{option}</span>
                    <span aria-hidden="true">{amount === option ? "Selected" : "Choose"}</span>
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
                  placeholder="Amount in rupees"
                  className="input"
                />
              </div>

              <button type="button" className="btn-primary">
                Continue with contribution
              </button>
              <p className="field-hint">
                No payment is processed in this frontend demonstration.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="band rule-top">
        <div className="wrap shell">
          <p className="closing-line">
            The service stays free because some families give, and because no
            one takes a commission from a marriage.
          </p>
        </div>
      </section>
    </div>
  );
}
