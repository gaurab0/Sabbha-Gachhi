import React, { useState } from "react";

/**
 * ReportConcernForm
 * Component 4 of the Sabha Gachhi matrimonial-registration site.
 * Reached via a quiet link in the Status Page footer.
 * Reusable form whose parent supplies the authenticated report submission.
 */

type ConcernTopic =
  | "detail_feels_wrong"
  | "unwanted_contact"
  | "unsure_about_match"
  | "something_else"
  | "";

interface ConcernSubmission {
  registrationId: string;
  topic: ConcernTopic;
  description: string;
  contactBack: string;
}

interface ReportConcernFormProps {
  registrationId: string;
  onSubmit: (submission: ConcernSubmission) => Promise<void> | void;
  onBackToStatus: () => void;
}

const TOPIC_OPTIONS: { value: ConcernTopic; label: string }[] = [
  { value: "detail_feels_wrong", label: "A detail about the registration feels wrong" },
  { value: "unwanted_contact", label: "Someone contacted us in a way that felt off" },
  { value: "unsure_about_match", label: "I am unsure about a proposed match" },
  { value: "something_else", label: "Something else" },
];

export default function ReportConcernForm({
  registrationId,
  onSubmit,
  onBackToStatus,
}: ReportConcernFormProps): React.ReactElement {
  const [regId, setRegId] = useState(registrationId);
  const [topic, setTopic] = useState<ConcernTopic>("");
  const [description, setDescription] = useState("");
  const [contactBack, setContactBack] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const canSubmit = description.trim().length > 0;

  const handleSubmit = async () => {
    if (!canSubmit || submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    const submission: ConcernSubmission = {
      registrationId: regId,
      topic,
      description,
      contactBack,
    };
    try {
      await onSubmit(submission);
      setSubmitted(true);
    } catch {
      setSubmitError("We could not send your concern. Your message is still here. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="letter-page">
        <div className="letter-shell">
          <p className="eyebrow">Received</p>
          <h1 className="app-title">We have this.</h1>
          <p className="app-lede">
            A panjikar will look into it and follow up privately. Nothing about
            this is shared with anyone else involved in the registration or the
            match.
          </p>
          <div className="hero-actions">
            <button type="button" className="btn-outline" onClick={onBackToStatus}>
              Back to status
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="letter-page">
      <div className="letter-shell">
        <header className="letter-head">
          <button type="button" className="btn-quiet" onClick={onBackToStatus}>
            ← Back to status
          </button>
          <p className="eyebrow">Private</p>
        </header>

        <main className="letter-body">
          <h1 className="app-title">If something does not feel right, tell us.</h1>
          <p className="app-lede">
            This goes straight to a panjikar, privately. Write as much or as
            little as you like. There is no wrong way to say it.
          </p>

          <div className="field">
            <label htmlFor="concern-reference" className="label">
              Registration reference (if you have it)
            </label>
            <input
              id="concern-reference"
              className="input"
              value={regId}
              onChange={(e) => setRegId(e.target.value)}
              maxLength={20}
              placeholder="e.g. SG-482913"
            />
          </div>

          <div className="field">
            <span className="label">What is this about? (optional)</span>
            <div className="choice-list" role="group" aria-label="Concern topic">
              {TOPIC_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className="choice-row"
                  aria-pressed={topic === opt.value}
                  onClick={() => setTopic(topic === opt.value ? "" : opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label htmlFor="concern-description" className="label">
              What happened, in your own words
            </label>
            <textarea
              id="concern-description"
              className="textarea"
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell us what is going on. Take your time."
            />
          </div>

          <div className="field">
            <label htmlFor="concern-contact-back" className="label">
              Best way to reach you back (optional)
            </label>
            <input
              id="concern-contact-back"
              className="input"
              value={contactBack}
              onChange={(e) => setContactBack(e.target.value)}
              maxLength={200}
              placeholder="Phone or email, only if you would like a follow-up"
            />
          </div>

          <div className="hero-actions">
            <button
              type="button"
              className="btn-primary"
              disabled={!canSubmit || submitting}
              onClick={handleSubmit}
            >
              {submitting ? "Sending…" : "Send privately"}
            </button>
          </div>
          {submitError && (
            <p className="form-error" role="alert">
              {submitError}
            </p>
          )}
        </main>
      </div>
    </div>
  );
}
