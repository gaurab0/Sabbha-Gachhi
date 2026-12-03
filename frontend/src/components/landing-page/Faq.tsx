import { Link } from "react-router-dom";

const faqs = [
  {
    question: "Who can be introduced through Sabha Gachhi?",
    answer:
      "Access is extended through verified families already within the Sabha circle. There is no open registration, no public listing, and nothing to browse — an introduction begins with a sponsor who can vouch for your family.",
  },
  {
    question: "Is there a fee to register or to be introduced?",
    answer:
      "No. Sabha Gachhi is a non-profit community service. Registration and introductions carry no fee, there is no advertising, and family information is never sold. Voluntary contributions support the panjikars' record-keeping work.",
  },
  {
    question: "What does panji verification actually involve?",
    answer:
      "Your family's lineage record — mool and gotra — is examined and certified by recognised panjikars. Automated checks screen for close blood relations first; a panjikar then reviews the case by hand before any introduction is proposed.",
  },
  {
    question: "How much of our information is shared?",
    answer:
      "Nothing is public or searchable. A proposed family sees only the details the panjikar shares, the same details are shared with you, and each family's answer stays private until both have responded.",
  },
  {
    question: "When do we speak to the other family directly?",
    answer:
      "Contact is opened only after both families have accepted a proposal — inside the platform first, never as a raw phone number. If a proposal does not feel right, declining it is private and final.",
  },
  {
    question: "Can our family still attend the Saurath Mela?",
    answer:
      "Yes. The mela remains an in-person gathering held during Ashadh, and no online registration is required to attend. Sabha Gachhi is the quieter, private continuation of the same consultation.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="border-t border-border">
      <div className="column column--wide page-section">
        <div className="grid gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-16 lg:gap-24">
          <div>
            <p className="eyebrow eyebrow--left">§ 06 — Before You Begin</p>
            <h2 className="m-0 mb-5 text-section leading-[1.12] text-balance">
              Questions families ask
            </h2>
            <p className="m-0 mb-6 max-w-[32rem] text-body leading-relaxed text-text/80">
              A few things are worth knowing before a sponsor writes to the
              Sabha. If your question is not here, the charter explains the
              work in full.
            </p>
            <Link to="/about" className="btn-outline">
              Read our charter
            </Link>
          </div>

          <div className="faq-list">
            {faqs.map((faq) => (
              <details key={faq.question} className="faq-item">
                <summary>
                  <span>{faq.question}</span>
                </summary>
                <p className="faq-item__answer m-0">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
