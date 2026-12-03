import React, { useState } from "react";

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
  registrationId?: string;
  onSubmit?: (submission: ConcernSubmission) => Promise<void> | void;
  onBackToStatus?: () => void;
}

const TOPIC_OPTIONS: { value: ConcernTopic; label: string }[] = [
  { value: "detail_feels_wrong", label: "A detail about the registration feels wrong" },
  { value: "unwanted_contact", label: "Someone contacted us in a way that felt off" },
  { value: "unsure_about_match", label: "I'm unsure about a proposed match" },
  { value: "something_else", label: "Something else" },
];

export default function ReportConcernForm({
  registrationId = "",
  onSubmit,
  onBackToStatus,
}: ReportConcernFormProps): React.ReactElement {
  const [regId, setRegId] = useState(registrationId);
  const [topic, setTopic] = useState<ConcernTopic>("");
  const [description, setDescription] = useState("");
  const [contactBack, setContactBack] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const canSubmit = description.trim().length > 0;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setError("");
    setSubmitting(true);
    const submission: ConcernSubmission = {
      registrationId: regId,
      topic,
      description,
      contactBack,
    };
    try {
      if (onSubmit) {
        await onSubmit(submission);
      } else {
        await new Promise((resolve) => setTimeout(resolve, 700));
      }
      setSubmitted(true);
    } catch {
      // Keep the form populated so the family can retry without retyping.
      setError("That didn't reach us. Check your connection and try again — your words are still here.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <main className="auth-shell" aria-labelledby="concern-received-title">
        <button type="button" className="auth-shell__back" onClick={() => onBackToStatus?.()}>
          <span aria-hidden="true">←</span>
          <span>Back to status</span>
        </button>
        <div className="auth-shell__header column column--auth">
          <div className="auth-shell__mark" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3c-1.5 3-4.5 6-4.5 9a4.5 4.5 0 0 0 9 0c0-3-3-6-4.5-9z" />
            </svg>
          </div>
          <div>
            <p className="auth-shell__kicker">Saurath Sabha Gachhi</p>
            <p className="auth-shell__subtle">Private report received</p>
          </div>
        </div>
        <div className="auth-card column column--auth">
          <header className="auth-card__header">
            <p className="eyebrow eyebrow--left">Received</p>
            <h1 className="auth-card__title" id="concern-received-title">We have this.</h1>
            <p className="auth-card__lead">
              A panjikar will look into it and follow up with you privately. Nothing about this is shared with anyone else involved in the registration or match.
            </p>
          </header>
          <button type="button" className="btn-primary" onClick={() => onBackToStatus?.()}>
            Back to status
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="auth-shell" aria-labelledby="concern-title">
      <button type="button" className="auth-shell__back" onClick={() => onBackToStatus?.()}>
        <span aria-hidden="true">←</span>
        <span>Back to status</span>
      </button>
      <div className="auth-shell__header column column--auth">
        <div className="auth-shell__mark" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3c-1.5 3-4.5 6-4.5 9a4.5 4.5 0 0 0 9 0c0-3-3-6-4.5-9z" />
          </svg>
        </div>
        <div>
          <p className="auth-shell__kicker">Saurath Sabha Gachhi</p>
          <p className="auth-shell__subtle">Tell us privately</p>
        </div>
      </div>
      <div className="auth-card column column--auth">
        <header className="auth-card__header">
          <p className="eyebrow eyebrow--left">Report a concern</p>
          <h1 className="auth-card__title" id="concern-title">If something doesn&rsquo;t feel right, tell us.</h1>
          <p className="auth-card__lead">
            This goes straight to a panjikar, privately. Write as much or as little as you&rsquo;d like — there&rsquo;s no wrong way to say it.
          </p>
        </header>

        {error && (
          <p className="field-error mb-4" role="alert">{error}</p>
        )}

        <div className="form-grid">
          <div>
            <label className="label" htmlFor="concern-ref">Registration reference (if you have it)</label>
            <input id="concern-ref" className="input" value={regId} onChange={(e) => setRegId(e.target.value)} placeholder="e.g. SG-482913" />
          </div>

          <div>
            <span className="label" id="concern-topic-label">What&rsquo;s this about? (optional)</span>
            <div className="choice-group" role="group" aria-labelledby="concern-topic-label">
              {TOPIC_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={topic === opt.value}
                  className={`choice-option ${topic === opt.value ? "is-active" : ""}`}
                  onClick={() => setTopic(topic === opt.value ? "" : opt.value)}
                >
                  <span className="choice-option__text">
                    <span className="choice-option__title">{opt.label}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label" htmlFor="concern-desc">What happened, in your own words</label>
            <textarea
              id="concern-desc"
              className="textarea"
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell us what's going on. Take your time."
            />
          </div>

          <div>
            <label className="label" htmlFor="concern-contact">Best way to reach you back (optional)</label>
            <input
              id="concern-contact"
              className="input"
              value={contactBack}
              onChange={(e) => setContactBack(e.target.value)}
              placeholder="Phone or email — only if you'd like a follow-up"
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn-ghost" onClick={() => onBackToStatus?.()}>
              Back to status
            </button>
            <button type="button" className="btn-primary" disabled={!canSubmit || submitting} onClick={handleSubmit}>
              {submitting ? (
                <span className="flex items-center gap-2">
                  <span className="spinner" aria-hidden="true" />
                  Sending…
                </span>
              ) : (
                "Send privately"
              )}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}