import React, { useEffect, useState } from "react";
import {
  fetchMatchProposal,
  respondToMatchProposal,
} from "../api/registration";
import type { MatchProposalResponse } from "../api/registration";

interface MatchProposalScreenProps {
  matchId: string;
  onBackToStatus?: () => void;
}

export default function MatchProposalScreen({
  matchId,
  onBackToStatus,
}: MatchProposalScreenProps): React.ReactElement {
  const [proposal, setProposal] = useState<MatchProposalResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadErrorFor, setLoadErrorFor] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [confirmingDecline, setConfirmingDecline] = useState(false);
  const [working, setWorking] = useState(false);
  const [respondError, setRespondError] = useState<string | null>(null);

  useEffect(() => {
    fetchMatchProposal(matchId)
      .then(setProposal)
      .catch((err) => {
        console.error("Failed to load proposal:", err);
        setLoadErrorFor(matchId);
      })
      .finally(() => setLoading(false));
  }, [matchId, reloadKey]);

  const handleAccept = async () => {
    setWorking(true);
    setRespondError(null);
    try {
      const updated = await respondToMatchProposal(matchId, "accept");
      setProposal(updated);
    } catch (err) {
      console.error("Accept failed:", err);
      setRespondError(
        "We couldn't record your response. Please check your connection and try again.",
      );
    } finally {
      setWorking(false);
    }
  };

  const handleDeclineConfirmed = async () => {
    setWorking(true);
    setRespondError(null);
    try {
      const updated = await respondToMatchProposal(matchId, "decline");
      setProposal(updated);
      setConfirmingDecline(false);
    } catch (err) {
      console.error("Decline failed:", err);
      setRespondError(
        "We couldn't record your response. Please check your connection and try again.",
      );
    } finally {
      setWorking(false);
    }
  };

  if (loading) {
    return (
      <div className="auth-shell">
        <button type="button" className="auth-shell__back" onClick={() => onBackToStatus?.()}>
          <span aria-hidden="true">←</span>
          <span>Back to status</span>
        </button>
        <header className="auth-shell__header column column--auth">
          <div className="auth-shell__mark" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3c-1.5 3-4.5 6-4.5 9a4.5 4.5 0 0 0 9 0c0-3-3-6-4.5-9z" />
            </svg>
          </div>
          <div>
            <p className="auth-shell__kicker">Saurath Sabha Gachhi</p>
            <p className="auth-shell__subtle">Proposed match</p>
          </div>
        </header>
        <main className="auth-card column column--auth" aria-busy="true">
          <p className="sr-only" role="status">
            Loading the proposed match…
          </p>
          <div className="skeleton h-3 w-32" />
          <div className="skeleton mt-4 h-9 w-3/4" />
          <div className="skeleton mt-3 h-4 w-full" />
          <div className="skeleton mt-2 h-4 w-5/6" />
          <div className="skeleton mt-8 h-24 w-full" />
          <div className="skeleton mt-4 h-11 w-44 max-w-full" />
        </main>
      </div>
    );
  }

  if (!proposal && loadErrorFor === matchId) {
    return (
      <div className="auth-shell">
        <button type="button" className="auth-shell__back" onClick={() => onBackToStatus?.()}>
          <span aria-hidden="true">←</span>
          <span>Back to status</span>
        </button>
        <header className="auth-shell__header column column--auth">
          <div className="auth-shell__mark" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3c-1.5 3-4.5 6-4.5 9a4.5 4.5 0 0 0 9 0c0-3-3-6-4.5-9z" />
            </svg>
          </div>
          <div>
            <p className="auth-shell__kicker">Saurath Sabha Gachhi</p>
            <p className="auth-shell__subtle">Proposed match</p>
          </div>
        </header>
        <main className="auth-card column column--auth">
          <header className="auth-card__header">
            <p className="eyebrow eyebrow--left">Proposed match</p>
            <h1 className="auth-card__title">We couldn&rsquo;t load this proposal.</h1>
            <p className="auth-card__lead">
              This is usually a connection problem. Nothing has been changed —
              try again in a moment.
            </p>
          </header>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setLoading(true);
                setReloadKey((key) => key + 1);
              }}
            >
              Try again
            </button>
            <button type="button" className="btn-ghost" onClick={() => onBackToStatus?.()}>
              Back to status
            </button>
          </div>
        </main>
      </div>
    );
  }

  if (!proposal) {
    return (
      <div className="auth-shell">
        <button type="button" className="auth-shell__back" onClick={() => onBackToStatus?.()}>
          <span aria-hidden="true">←</span>
          <span>Back to status</span>
        </button>
        <header className="auth-shell__header column column--auth">
          <div className="auth-shell__mark" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3c-1.5 3-4.5 6-4.5 9a4.5 4.5 0 0 0 9 0c0-3-3-6-4.5-9z" />
            </svg>
          </div>
          <div>
            <p className="auth-shell__kicker">Saurath Sabha Gachhi</p>
            <p className="auth-shell__subtle">Proposed match</p>
          </div>
        </header>
        <main className="auth-card column column--auth">
          <header className="auth-card__header">
            <p className="eyebrow eyebrow--left">Proposed match</p>
            <h1 className="auth-card__title">This proposal couldn&rsquo;t be found.</h1>
            <p className="auth-card__lead">
              The link may have been mistyped or is no longer active. Please check with your panjikar.
            </p>
          </header>
          <button type="button" className="btn-ghost" onClick={() => onBackToStatus?.()}>
            Back to status
          </button>
        </main>
      </div>
    );
  }

  const state = proposal.state;

  return (
    <div className="auth-shell">
      <button type="button" className="auth-shell__back" onClick={() => onBackToStatus?.()}>
        <span aria-hidden="true">←</span>
        <span>Back to status</span>
      </button>
      <header className="auth-shell__header column column--auth">
        <div className="auth-shell__mark" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3c-1.5 3-4.5 6-4.5 9a4.5 4.5 0 0 0 9 0c0-3-3-6-4.5-9z" />
          </svg>
        </div>
        <div>
          <p className="auth-shell__kicker">Saurath Sabha Gachhi</p>
          <p className="auth-shell__subtle">Proposed match</p>
        </div>
      </header>

      <main className="auth-card column column--auth">
        <header className="auth-card__header">
          <p className="eyebrow eyebrow--left">Shared by your panjikar</p>
          <h1 className="auth-card__title">Proposed match</h1>
          <p className="auth-card__lead">
            {proposal.shared_by_panjikar || "Your panjikar"}
            {proposal.proposed_on ? ` · proposed ${proposal.proposed_on}` : ""}
          </p>
        </header>

        <section className="mb-8">
          <ul className="flex flex-col gap-3">
            {proposal.shared_details.map((line, idx) => (
              <li key={idx} className="alert alert--subtle">
                <p className="text-body">{line}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mb-8">
          <p className="label mb-3">Where this stands</p>
          <StateBanner state={state} />
        </section>

        {state === "waiting_you" && !confirmingDecline && (
          <section>
            <p className="text-body text-text/75 mb-6">
              Take whatever time is needed. There&rsquo;s no urgency here — respond when the family is ready.
            </p>
            {respondError && (
              <div className="alert alert--subtle mb-4" role="alert">
                <p className="field-error m-0">{respondError}</p>
              </div>
            )}
            <div className="form-actions justify-end">
              <button type="button" className="btn-ghost" onClick={() => setConfirmingDecline(true)} disabled={working}>
                Decline
              </button>
              <button type="button" className="btn-primary" onClick={handleAccept} disabled={working}>
                {working ? (
                  <span className="flex items-center gap-2">
                    <span className="spinner" aria-hidden="true" />
                    Recording…
                  </span>
                ) : (
                  "Accept"
                )}
              </button>
            </div>
          </section>
        )}

        {state === "waiting_you" && confirmingDecline && (
          <section className="alert alert--subtle">
            <div className="w-full">
              <p className="text-body mb-6">
                This will decline the proposal. The other family will only be told that it did not move forward — nothing more.
              </p>
              {respondError && (
                <div className="alert alert--subtle mb-4" role="alert">
                  <p className="field-error m-0">{respondError}</p>
                </div>
              )}
              <div className="flex flex-wrap items-center justify-end gap-3">
                <button type="button" className="btn-ghost" onClick={() => setConfirmingDecline(false)} disabled={working}>
                  Go back
                </button>
                <button type="button" className="btn-primary" onClick={handleDeclineConfirmed} disabled={working}>
                  {working ? (
                    <span className="flex items-center gap-2">
                      <span className="spinner" aria-hidden="true" />
                      Recording…
                    </span>
                  ) : (
                    "Yes, decline"
                  )}
                </button>
              </div>
            </div>
          </section>
        )}

        {state === "both_accepted" && (
          <ContactPanel
            contact={{
              guardianName: proposal.contact_guardian_name,
              phone: proposal.contact_phone,
              email: proposal.contact_email,
            }}
          />
        )}
      </main>
    </div>
  );
}

function StateBanner({ state }: { state: MatchProposalResponse["state"] }) {
  const copy: Record<MatchProposalResponse["state"], { title: string; body: string; tone: "warning" | "success" | "info" }> = {
    waiting_you: {
      title: "Waiting on your response",
      body: "The other family has been told of this proposal. Nothing moves forward until you respond.",
      tone: "warning",
    },
    waiting_other: {
      title: "Waiting on the other family",
      body: "You've accepted. We're waiting to hear from the other family — we'll let you know as soon as they respond.",
      tone: "warning",
    },
    both_accepted: {
      title: "Both families have accepted",
      body: "Contact details have been shared below, for the families to take things forward directly.",
      tone: "success",
    },
    declined: {
      title: "This proposal was declined",
      body: "No further action is needed. Thank you for responding with care and discretion.",
      tone: "info",
    },
  };
  const c = copy[state];
  return (
    <div className={`alert ${c.tone === "success" ? "alert--success" : c.tone === "warning" ? "alert--info" : "alert--subtle"}`}>
      <div>
        <p className="text-body font-semibold mb-1">{c.title}</p>
        <p className="text-body text-text/75">{c.body}</p>
      </div>
    </div>
  );
}

function ContactPanel({
  contact,
}: {
  contact: {
    guardianName?: string;
    phone?: string;
    email?: string;
  };
}) {
  return (
    <section>
      <p className="label mb-3">Contact details (private)</p>
      <dl className="card m-0 overflow-hidden p-0">
        {contact.guardianName && (
          <div className="kv-row px-5">
            <dt>Guardian</dt>
            <dd className="font-normal text-right">{contact.guardianName}</dd>
          </div>
        )}
        {contact.phone && (
          <div className="kv-row px-5">
            <dt>Phone</dt>
            <dd>
              <a href={`tel:${contact.phone}`} className="text-link font-semibold">
                {contact.phone}
              </a>
            </dd>
          </div>
        )}
        {contact.email && (
          <div className="kv-row px-5">
            <dt>Email</dt>
            <dd>
              <a href={`mailto:${contact.email}`} className="text-link font-semibold">
                {contact.email}
              </a>
            </dd>
          </div>
        )}
      </dl>
      <p className="text-caption text-text/70 mt-3">Please keep these details private and use them respectfully.</p>
    </section>
  );
}
