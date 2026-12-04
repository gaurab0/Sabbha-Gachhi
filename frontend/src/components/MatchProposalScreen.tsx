import React, { useEffect, useState } from "react";
import {
  fetchMatchProposal,
  respondToMatchProposal,
} from "../api/registration";
import type { MatchProposalResponse } from "../api/registration";

/**
 * MatchProposalScreen
 * Component 3 of the Sabha Gachhi matrimonial-registration site.
 * Reached from the Status Page's "View & respond" action.
 * Loads proposal details and records family responses through the API.
 */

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
  const [confirmingDecline, setConfirmingDecline] = useState(false);
  const [working, setWorking] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [actionError, setActionError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    fetchMatchProposal(matchId)
      .then((data) => {
        if (!ignore) setProposal(data);
      })
      .catch(() => {
        if (!ignore) setLoadError(true);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [matchId, loadAttempt]);

  const handleAccept = async () => {
    setActionError(false);
    setWorking(true);
    try {
      const updated = await respondToMatchProposal(matchId, "accept");
      setProposal(updated);
    } catch (err) {
      console.error("Accept failed:", err);
      setActionError(true);
    } finally {
      setWorking(false);
    }
  };

  const handleDeclineConfirmed = async () => {
    setActionError(false);
    setWorking(true);
    try {
      const updated = await respondToMatchProposal(matchId, "decline");
      setProposal(updated);
    } catch (err) {
      console.error("Decline failed:", err);
      setActionError(true);
    } finally {
      setWorking(false);
      setConfirmingDecline(false);
    }
  };

  if (loading) {
    return (
      <div className="letter-page">
        <div className="letter-shell">
          <p className="app-muted">Loading this proposal…</p>
        </div>
      </div>
    );
  }

  if (!proposal) {
    return (
      <div className="letter-page">
        <div className="letter-shell">
          <button type="button" className="btn-quiet" onClick={() => onBackToStatus?.()}>
            ← Back to status
          </button>
          <p className="eyebrow">Proposed match</p>
          <h1 className="app-title">
            {loadError ? "This proposal could not be loaded." : "This proposal could not be found."}
          </h1>
          <p className="app-lede">
            {loadError
              ? "Check your connection and try again."
              : "The link may have been mistyped or is no longer active. Please check with your panjikar."}
          </p>
          {loadError && (
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setLoading(true);
                setLoadError(false);
                setLoadAttempt((attempt) => attempt + 1);
              }}
            >
              Try again
            </button>
          )}
        </div>
      </div>
    );
  }

  const state = proposal.state;

  return (
    <div className="letter-page">
      <div className="letter-shell">
        <header className="letter-head">
          <button
            type="button"
            className="btn-quiet"
            onClick={() => onBackToStatus?.()}
          >
            ← Back to status
          </button>
          <p className="eyebrow">Proposed match</p>
        </header>

        <main className="letter-body">
          <h1 className="flow-title">A proposed match.</h1>
          <p className="letter-meta">
            Shared by {proposal.shared_by_panjikar} · proposed {proposal.proposed_on}
          </p>

          <ul className="letter-facts">
            {proposal.shared_details.map((line, idx) => (
              <li key={idx}>{line}</li>
            ))}
          </ul>

          <section className="letter-section">
            <h2>Where this stands</h2>
            <StateBanner state={state} />
          </section>

          {actionError && (
            <p className="form-error" role="alert">
              We could not record your response. Check your connection and try
              again.
            </p>
          )}

          {state === "waiting_you" && !confirmingDecline && (
            <section className="letter-section">
              <p className="app-lede">
                Take whatever time is needed. There is no urgency here. Respond
                when the family is ready.
              </p>
              <div className="hero-actions">
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setConfirmingDecline(true)}
                  disabled={working}
                >
                  Decline
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleAccept}
                  disabled={working}
                >
                  {working ? "Recording…" : "Accept"}
                </button>
              </div>
            </section>
          )}

          {state === "waiting_you" && confirmingDecline && (
            <section className="letter-section">
              <div className="letter-confirm">
                <p>
                  This will decline the proposal. The other family will only be
                  told that it did not move forward. Nothing more is shared.
                </p>
                <div className="hero-actions">
                  <button
                    type="button"
                    className="btn-quiet"
                    onClick={() => setConfirmingDecline(false)}
                    disabled={working}
                  >
                    Go back
                  </button>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={handleDeclineConfirmed}
                    disabled={working}
                  >
                    {working ? "Recording…" : "Yes, decline"}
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
    </div>
  );
}

function StateBanner({ state }: { state: MatchProposalResponse["state"] }) {
  const copy: Record<MatchProposalResponse["state"], { title: string; body: string }> = {
    waiting_you: {
      title: "Waiting on your response",
      body: "The other family has been told of this proposal. Nothing moves forward until you respond.",
    },
    waiting_other: {
      title: "Waiting on the other family",
      body: "You have accepted. We are waiting to hear from the other family and will let you know as soon as they respond.",
    },
    both_accepted: {
      title: "Both families have accepted",
      body: "Contact details have been shared below, for the families to take things forward directly.",
    },
    declined: {
      title: "This proposal did not move forward",
      body: "No contact details were ever shared. Your panjikar will keep this in mind for future proposals.",
    },
  };
  const c = copy[state];
  return (
    <div className={`letter-state letter-state--${state}`}>
      <p className="letter-state__title">{c.title}</p>
      <p className="letter-state__body">{c.body}</p>
    </div>
  );
}

function ContactPanel({
  contact,
}: {
  contact: { guardianName: string; phone: string; email: string };
}) {
  return (
    <section className="letter-section">
      <h2>Contact details</h2>
      <dl className="definition-list">
        <div>
          <dt>Guardian</dt>
          <dd>{contact.guardianName}</dd>
        </div>
        <div>
          <dt>Phone</dt>
          <dd>{contact.phone}</dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd>{contact.email}</dd>
        </div>
      </dl>
      <p className="app-muted">Please keep these details private and use them respectfully.</p>
    </section>
  );
}
