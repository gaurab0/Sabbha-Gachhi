import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  fetchMyRegistrationStatus,
  withdrawMyRegistration,
} from '../api/registrations'
import type { RegistrationStatusResponse, MatchProposalResponse } from '../api/registrations'
import { ApiError } from '../api/client'
import MatchDetailsModal from './MatchDetailsModal'
import ConfirmWithdrawDialog from './ConfirmWithdrawDialog'

export default function StatusPage() {
  const [status, setStatus] = useState<RegistrationStatusResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [retryCount, setRetryCount] = useState(0)
  const [withdrawing, setWithdrawing] = useState(false)
  const [confirmingWithdraw, setConfirmingWithdraw] = useState(false)
  const [withdrawn, setWithdrawn] = useState(false)
  const [withdrawError, setWithdrawError] = useState<string | null>(null)
  const [detailsOpen, setDetailsOpen] = useState<MatchProposalResponse | null>(null)

  const reload = useCallback(() => {
    setLoading(true)
    setLoadError(null)
    setNotFound(false)
    setRetryCount((c) => c + 1)
  }, [])

  useEffect(() => {
    let ignore = false
    fetchMyRegistrationStatus()
      .then((data) => {
        if (ignore) return
        setStatus(data)
        // The backend now returns withdrawn registrations instead of 404ing
        // them, so a reload after withdrawing still reflects reality rather
        // than falling into the "notFound" branch below.
        if (data?.withdrawn) {
          setWithdrawn(true)
        }
      })
      .catch((err) => {
        if (ignore) return
        if (err instanceof ApiError && err.status === 404) {
          setNotFound(true)
        } else if (err instanceof ApiError && err.status === 401) {
          setLoadError('Your session seems to have expired. Please log in again.')
        } else {
          console.error('Failed to load status:', err)
          setLoadError('Unable to load registration status. Please check your connection and try again.')
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false)
        }
      })

    return () => {
      ignore = true
    }
  }, [retryCount])

  const handleWithdrawConfirmed = async (reason: string) => {
    setWithdrawing(true)
    setWithdrawError(null)
    try {
      await withdrawMyRegistration(reason)
      setWithdrawn(true)
      setConfirmingWithdraw(false)
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        // The endpoint is idempotent for an existing withdrawn registration.
        // A 404 therefore means the server could not find the registration;
        // don't show a success state for a request that did not update it.
        setWithdrawError(
          "We couldn't find this registration. Reload the page and try again."
        )
      } else if (err instanceof ApiError && err.status === 403) {
        setWithdrawError("You don't have permission to withdraw this registration.")
      } else if (err instanceof ApiError && err.status === 401) {
        // An expired session usually redirects to login via the api client;
        // if we get here, invite re-login without losing dialog context.
        setWithdrawError('Your session seems to have expired. Please log in again and retry.')
      } else {
        // Network failure, 5xx — keep the dialog open for a retry.
        setWithdrawError(
          'Something went wrong and the registration was not withdrawn. ' +
          'Check your connection and try again.'
        )
      }
    } finally {
      setWithdrawing(false)
    }
  }

  const handleMatchResponded = (updated: MatchProposalResponse) => {
    setStatus((prev) => {
      if (!prev) return prev
      const currentMatches = prev.matches ?? []
      return {
        ...prev,
        matches: currentMatches.map((m) => (m.id === updated.id ? updated : m)),
      }
    })
    setDetailsOpen(null) // close modal after respond
  }

  const openMatchDetails = (match: MatchProposalResponse) => {
    setDetailsOpen(match)
  }

  const shell = (children: ReactNode) => (
    <main className="app-page">
      <div className="app-shell">{children}</div>
    </main>
  )

  const stateScreen = (
    kicker: string,
    title: string,
    body: string,
    action?: ReactNode,
  ) => shell(
    <>
      <p className="eyebrow">{kicker}</p>
      <h1 className="display app-title">{title}</h1>
      <p className="app-lede">{body}</p>
      {action && <div className="hero-actions">{action}</div>}
    </>,
  )

  if (loading) {
    return shell(<p className="app-muted">Loading your registration…</p>)
  }

  if (loadError) {
    return stateScreen(
      'Error',
      'Something went wrong',
      loadError,
      <>
        <button type="button" className="btn-primary" onClick={reload}>
          Try again
        </button>
        <Link to="/" className="btn-outline">
          Back home
        </Link>
      </>,
    )
  }

  if (status?.email_verified === false) {
    return stateScreen(
      'Email verification required',
      'Please verify your email',
      'Your email address needs to be verified before your registration status can be displayed.',
      <Link to="/verify-email" className="btn-primary">Verify your email</Link>,
    )
  }

  const hasRegistration = Boolean(status?.reference || status?.candidate_name)
  if (notFound || (status && !hasRegistration)) {
    return stateScreen(
      'No registration yet',
      'Nothing to show here yet.',
      "This account is not tied to a registration yet. Once a family member registers, its status will appear here.",
      <Link to="/register" className="btn-primary">Start a registration</Link>,
    )
  }

  if (!status) {
    return stateScreen(
      'No registration found',
      'Unable to find registration status',
      'Something went wrong loading your status. Please try again.',
      <button type="button" className="btn-primary" onClick={reload}>Try again</button>,
    )
  }

  if (withdrawn) {
    return stateScreen(
      'Registration withdrawn',
      'This registration has been withdrawn.',
      "No further action will be taken on it. If the family wishes to register again in the future, they are welcome to.",
      <Link to="/register" className="btn-primary">Register again</Link>,
    )
  }

  const canViewDetails = status.verification_status === 'verified'
  const matches = status.matches ?? []

  return shell(
    <>
      <header className="dossier-head">
        <p className="eyebrow">Registration</p>
        <h1 className="display app-title">{status.candidate_name || 'Candidate'}</h1>
        <dl className="dossier-meta">
          <div>
            <dt>Reference</dt>
            <dd className="tabular">{status.reference || '—'}</dd>
          </div>
          <div>
            <dt>Registered by</dt>
            <dd>{status.guardian_name || 'Guardian'}</dd>
          </div>
        </dl>
      </header>

      <section className="dossier-section">
        <div className="dossier-section__head">
          <h2>Review</h2>
          <VerificationBadge status={status.verification_status ?? 'pending'} />
        </div>
        {status.verification_status === 'pending' ? (
          <p className="dossier-note">
            A panjikar is reading the family and lineage details. This usually
            takes a few days. There is nothing needed from you right now.
          </p>
        ) : (
          <p className="dossier-note">
            The family record has been checked. Proposed matches appear below
            when a panjikar has one to share.
          </p>
        )}
      </section>

      <section className="dossier-section">
        <div className="dossier-section__head">
          <h2>
            Proposed match{matches.length !== 1 ? 'es' : ''}
          </h2>
          <span className="tabular app-muted">{matches.length}</span>
        </div>
        {matches.length > 0 ? (
          <div className="match-list">
            {matches.map((match) => (
              <MatchPreview
                key={match.id}
                match={match}
                disabled={!canViewDetails}
                onOpen={() => openMatchDetails(match)}
              />
            ))}
          </div>
        ) : (
          <p className="dossier-note">
            No match has been proposed yet. A panjikar will contact the family
            directly when there is someone to share.
          </p>
        )}
      </section>

      {detailsOpen && (
        <MatchDetailsModal
          matchId={String(detailsOpen.id)}
          summary={detailsOpen}
          onClose={() => setDetailsOpen(null)}
          onResponded={handleMatchResponded}
        />
      )}

      <section className="dossier-section">
        {!confirmingWithdraw ? (
          <button
            type="button"
            className="btn-outline"
            onClick={() => {
              setWithdrawError(null)
              setConfirmingWithdraw(true)
            }}
          >
            Withdraw registration
          </button>
        ) : (
          <ConfirmWithdrawDialog
            matchState={
              matches.some((m) => m?.state === 'both_accepted')
                ? 'both_accepted'
                : matches.some((m) => m?.state === 'waiting_you' || m?.state === 'waiting_other')
                ? 'waiting_you'
                : null
            }
            withdrawing={withdrawing}
            error={withdrawError}
            onCancel={() => {
              if (!withdrawing) {
                setWithdrawError(null)
                setConfirmingWithdraw(false)
              }
            }}
            onConfirm={(reason) => void handleWithdrawConfirmed(reason)}
          />
        )}
      </section>

      <p className="concern-link">
        <Link
          to={status.reference ? `/concern?ref=${encodeURIComponent(status.reference)}` : '/concern'}
        >
          Something not right? Report a concern, privately.
        </Link>
      </p>
    </>,
  )
}

function VerificationBadge({ status }: { status?: 'pending' | 'verified' | string }) {
  const verified = status === 'verified'
  return (
    <span className={verified ? 'status-mark status-mark--verified' : 'status-mark'}>
      {verified ? 'Verified' : 'Pending'}
    </span>
  )
}

function MatchPreview({
  match,
  disabled,
  onOpen,
}: {
  match: MatchProposalResponse
  disabled: boolean
  onOpen: () => void
}) {
  const stateText: Record<string, string> = {
    waiting_you: 'Waiting on your response',
    waiting_other: 'Waiting on the other family',
    both_accepted: 'Both families have accepted',
    declined: 'This proposal was declined',
  }
  const details = match?.shared_details ?? []
  return (
    <article className="match-row">
      <div>
        <p className="app-muted">
          Shared by {match?.shared_by_panjikar || 'Panjikar'}
        </p>
        {details.length > 0 && (
          <ul className="match-row__details">
            {details.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        )}
        <p className="app-muted">
          {match?.state ? stateText[match.state] || match.state : ''}
        </p>
        {disabled && (
          <p className="app-muted">
            Full details unlock once your registration is verified.
          </p>
        )}
      </div>
      <button
        type="button"
        className="btn-primary"
        onClick={onOpen}
        disabled={disabled}
        title={disabled ? 'Available after your registration is verified' : undefined}
      >
        View and respond
      </button>
    </article>
  )
}
