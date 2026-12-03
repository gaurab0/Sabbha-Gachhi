import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  fetchMyRegistrationStatus,
  withdrawMyRegistration,
} from '../api/registrations'
import type { RegistrationStatusResponse, MatchProposalResponse } from '../api/registrations'
import { ApiError } from '../api/client'
import { useAuth } from '../context/useAuth'
import MatchDetailsModal from './MatchDetailsModal'
import ConfirmWithdrawDialog from './ConfirmWithdrawDialog'

interface StatusPageProps {
  onReportConcern?: () => void
}

function SignedOutStatus() {
  return (
    <main className="page-section">
      <div className="column column--narrow">
        <p className="eyebrow eyebrow--left">Registration status</p>
        <h1 className="m-0 mb-4 text-section leading-[1.1] text-primary text-balance">
          Sign in to see where your family&rsquo;s registration stands.
        </h1>
        <p className="m-0 mb-4 max-w-[48ch] text-body leading-relaxed text-text/80">
          Status, verification progress and proposed matches are private to the
          account that registered. A registration reference is not a public
          lookup key, so there is nothing to search here by design.
        </p>
        <p className="m-0 mb-8 max-w-[48ch] text-body leading-relaxed text-text/80">
          Sign in with the account your family used. If that is not possible,
          ask your panjikar to reach the guardian on record.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link to="/login" className="btn-primary">
            Log in
          </Link>
          <Link to="/signup" className="btn-outline">
            Create an account
          </Link>
        </div>
        <div className="card mt-10">
          <p className="eyebrow eyebrow--left">New to Sabha Gachhi?</p>
          <p className="m-0 mb-5 max-w-[48ch] text-body leading-relaxed text-text/80">
            Access begins with a verified sponsor from within the Sabha. If your
            family has one, registration starts with a private invitation.
          </p>
          <Link to="/request-invite" className="btn-outline">
            Request an invitation
          </Link>
        </div>
      </div>
    </main>
  );
}

/** The public /status-check route is not gated, so a signed-out family must be
 *  invited to log in rather than shown an API error. /status itself stays
 *  behind VerifiedRoute. */
export default function StatusPage(props: StatusPageProps) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <SignedOutStatus />;
  return <StatusDashboard {...props} />;
}

function StatusDashboard({ onReportConcern }: StatusPageProps) {
  const [status, setStatus] = useState<RegistrationStatusResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [needsLogin, setNeedsLogin] = useState(false)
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
    setNeedsLogin(false)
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
          setNeedsLogin(true)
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
        // Already withdrawn (e.g. retried in another tab): the backend is
        // idempotent, so reflect the withdrawn state instead of erroring.
        setWithdrawn(true)
        setConfirmingWithdraw(false)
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

  const shell = (children: React.ReactNode) => (
    <main className="page-section">
      <div className="column column--narrow">{children}</div>
    </main>
  )

  if (loading) {
    return <StatusSkeleton />
  }

  if (loadError) {
    return shell(
      <>
        <p className="eyebrow eyebrow--left">Error</p>
        <h1 className="text-section text-primary mb-4">Something went wrong</h1>
        <div className="alert mb-8">
          <p className="text-body leading-relaxed">{loadError}</p>
        </div>
        <div className="flex flex-wrap gap-4">
          {needsLogin ? (
            <Link to="/login" className="btn-primary">
              Log in again
            </Link>
          ) : (
            <button type="button" className="btn-primary" onClick={reload}>
              Try again
            </button>
          )}
          <Link to="/" className="btn-outline">
            Back home
          </Link>
        </div>
      </>
    )
  }

  if (status?.email_verified === false) {
    return shell(
      <>
        <p className="eyebrow eyebrow--left">Email verification required</p>
        <h1 className="text-section text-primary mb-4">Please verify your email</h1>
        <div className="alert mb-8">
          <p className="text-body leading-relaxed">
            Your email address needs to be verified before your registration status can be displayed.
          </p>
        </div>
        <Link to="/verify-email" className="btn-primary">Verify your email</Link>
      </>
    )
  }

  const hasRegistration = Boolean(status?.reference || status?.candidate_name)
  if (notFound || (status && !hasRegistration)) {
    return shell(
      <div className="empty-state">
        <p className="eyebrow">No registration yet</p>
        <h1 className="text-section text-primary m-0">Nothing to show here yet.</h1>
        <p className="max-w-[46ch] text-body leading-relaxed text-text/75">
          This account isn't tied to a registration yet. Once a family member registers,
          its status will appear here.
        </p>
        <Link to="/register" className="btn-primary mt-2">Start a registration</Link>
      </div>
    )
  }

  if (!status) {
    return shell(
      <div className="empty-state">
        <p className="eyebrow">No registration found</p>
        <h1 className="text-section text-primary m-0">Unable to find registration status</h1>
        <p className="max-w-[46ch] text-body leading-relaxed text-text/75">
          Something went wrong loading your status. Please try again.
        </p>
        <button type="button" className="btn-primary mt-2" onClick={reload}>
          Try again
        </button>
      </div>
    )
  }

  if (withdrawn) {
    return shell(
      <div className="empty-state">
        <p className="eyebrow">Registration withdrawn</p>
        <h1 className="text-section text-primary m-0">This registration has been withdrawn.</h1>
        <p className="max-w-[46ch] text-body leading-relaxed text-text/75">
          No further action will be taken on it. If the family wishes to register again
          in the future, they're welcome to.
        </p>
        <Link to="/register" className="btn-primary mt-2">Register again</Link>
      </div>
    )
  }

  const canViewDetails = status.verification_status === 'verified'
  const matches = status.matches ?? []

  return (
    <main className="page-section">
      <div className="column column--wide">
        <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5 border-b border-border pb-8">
          <div>
            <p className="eyebrow eyebrow--left">Family dashboard</p>
            <h1 className="m-0 text-section leading-[1.1] text-primary">
              {status.candidate_name || 'Candidate'}
            </h1>
            <p className="m-0 mt-3 font-sans text-caption text-text/70">
              Reference {status.reference || '—'} · Registered by {status.guardian_name || 'Guardian'}
            </p>
          </div>
          <VerificationBadge status={status.verification_status ?? 'pending'} />
        </header>

        <StatusRail
          verified={status.verification_status === 'verified'}
          hasProposal={matches.length > 0}
          accepted={matches.some((m) => m?.state === 'both_accepted')}
        />

        <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1.45fr_0.85fr] lg:gap-14">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border pb-3">
              <h2 className="m-0 text-subheading font-semibold">
                Proposed match{matches.length !== 1 ? 'es' : ''}
              </h2>
              <span className="font-sans text-caption text-text/70">
                {matches.length} {matches.length === 1 ? 'proposal' : 'proposals'}
              </span>
            </div>

            {matches.length > 0 ? (
              <ul className="m-0 list-none p-0">
                {matches.map((match) => (
                  <MatchPreview
                    key={match.id}
                    match={match}
                    disabled={!canViewDetails}
                    onOpen={() => openMatchDetails(match)}
                  />
                ))}
              </ul>
            ) : (
              <div className="alert alert--subtle mt-6">
                <p className="m-0 text-body leading-relaxed text-text/75">
                  No match has been proposed yet. We'll reach out directly when there's someone
                  to share.
                </p>
              </div>
            )}

            <div className="mt-12 border-t border-border pt-6">
              <h2 className="m-0 mb-2 text-subheading font-semibold">
                Withdraw this registration
              </h2>
              <p className="m-0 mb-5 max-w-[52ch] text-body leading-relaxed text-text/75">
                Withdrawing ends review and introductions for this registration. The family
                can begin again later if it wishes.
              </p>
              {!confirmingWithdraw && (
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
              )}
              {confirmingWithdraw && (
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
            </div>
          </div>

          <aside className="flex flex-col gap-8">
            <div className="card">
              <p className="eyebrow eyebrow--left mb-3">Verification</p>
              {status.verification_status === 'verified' ? (
                <p className="m-0 text-body leading-relaxed text-text/80">
                  The family and panji details have been checked by a panjikar.
                  Introductions can now be proposed; nothing is shared until both
                  families consent.
                </p>
              ) : (
                <>
                  <p className="m-0 text-body leading-relaxed text-text/80">
                    A panjikar is reviewing the family and lineage details. This
                    usually takes a few days — there is nothing further needed from
                    you right now.
                  </p>
                  <p className="m-0 mt-3 font-sans text-caption text-text/70">
                    Matches stay locked until verification is complete.
                  </p>
                </>
              )}
            </div>

            <div>
              <h2 className="m-0 mb-2 font-sans text-eyebrow font-semibold uppercase tracking-[0.14em] text-text/70">
                Registration record
              </h2>
              <dl className="m-0 border-t border-border">
                <div className="kv-row">
                  <dt>Reference</dt>
                  <dd>{status.reference || '—'}</dd>
                </div>
                <div className="kv-row">
                  <dt>Guardian</dt>
                  <dd>{status.guardian_name || '—'}</dd>
                </div>
                <div className="kv-row">
                  <dt>Status</dt>
                  <dd>
                    {status.verification_status === 'verified'
                      ? 'Verified'
                      : 'In review'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="quote-block">
              <p className="m-0 text-body leading-relaxed text-text/80">
                Your registration is visible only to the panjikar and, once a
                proposal is made, to the family being introduced.
              </p>
            </div>

            {onReportConcern ? (
              <button
                type="button"
                className="btn-quiet self-start text-left"
                onClick={onReportConcern}
              >
                Something not right? Report a concern, privately.
              </button>
            ) : (
              <Link
                to={`/concern${status.reference ? `?ref=${encodeURIComponent(status.reference)}` : ''}`}
                className="btn-quiet self-start text-left"
              >
                Something not right? Report a concern, privately.
              </Link>
            )}
          </aside>
        </div>

        {detailsOpen && (
          <MatchDetailsModal
            matchId={String(detailsOpen.id)}
            summary={detailsOpen}
            onClose={() => setDetailsOpen(null)}
            onResponded={handleMatchResponded}
          />
        )}
      </div>
    </main>
  )
}

function StatusSkeleton() {
  return (
    <main className="page-section" aria-busy="true">
      <div className="column column--wide">
        <p className="sr-only" role="status">
          Loading your registration…
        </p>
        <div className="flex flex-wrap items-end justify-between gap-5 border-b border-border pb-8">
          <div className="w-full max-w-[26rem]">
            <div className="skeleton h-3 w-28" />
            <div className="skeleton mt-4 h-9 w-64 max-w-full" />
            <div className="skeleton mt-4 h-4 w-80 max-w-full" />
          </div>
          <div className="skeleton h-7 w-24 rounded-full" />
        </div>

        <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1.45fr_0.85fr] lg:gap-14">
          <div>
            <div className="flex items-center justify-between gap-4 border-b border-border pb-3">
              <div className="skeleton h-6 w-40" />
              <div className="skeleton h-4 w-20" />
            </div>
            <div className="mt-6 space-y-5">
              <div className="skeleton h-24 w-full" />
              <div className="skeleton h-24 w-full" />
            </div>
            <div className="mt-12 border-t border-border pt-6">
              <div className="skeleton h-6 w-56 max-w-full" />
              <div className="skeleton mt-3 h-4 w-full max-w-[28rem]" />
              <div className="skeleton mt-5 h-11 w-52 max-w-full" />
            </div>
          </div>

          <aside className="flex flex-col gap-8">
            <div className="card">
              <div className="skeleton h-3 w-24" />
              <div className="skeleton mt-4 h-4 w-full" />
              <div className="skeleton mt-2 h-4 w-4/5" />
            </div>
            <div>
              <div className="skeleton h-3 w-32" />
              <div className="mt-3 space-y-3 border-t border-border pt-3">
                <div className="skeleton h-4 w-full" />
                <div className="skeleton h-4 w-3/4" />
                <div className="skeleton h-4 w-2/3" />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}

/** Compact ledger of the three stages a registration moves through. It uses
 *  only states the dashboard already knows about (verification + proposals),
 *  so the family can see where they are without opening anything. */
function StatusRail({
  verified,
  hasProposal,
  accepted,
}: {
  verified: boolean;
  hasProposal: boolean;
  accepted: boolean;
}) {
  const stages: Array<{
    label: string;
    state: 'done' | 'current' | 'pending';
  }> = [
    { label: 'Registered', state: 'done' },
    {
      label: 'Panji verification',
      state: verified ? 'done' : 'current',
    },
    {
      label: 'Introduction',
      // Only one stage can be current: while verification is open it owns the
      // marker, and introductions stay "not started" until the file clears.
      state: accepted ? 'done' : verified && hasProposal ? 'current' : 'pending',
    },
  ]

  const stateText: Record<string, string> = {
    done: 'Completed',
    current: 'Current stage',
    pending: 'Not started',
  }

  return (
    <ol
      aria-label="Registration progress"
      className="m-0 mt-6 list-none border-t border-border p-0 sm:mt-8 sm:grid sm:grid-cols-3 sm:border-t-0 sm:border-b sm:border-border"
    >
      {stages.map((stage, i) => (
        <li
          key={stage.label}
          aria-current={stage.state === 'current' ? 'step' : undefined}
          className={`flex items-center gap-3 border-b border-border py-2.5 last:border-b-0 sm:gap-2.5 sm:border-b-0 sm:py-4 sm:pr-4 ${
            i > 0 ? 'sm:border-l sm:border-border sm:pl-5' : ''
          }`}
        >
          <span
            aria-hidden="true"
            className={`h-2 w-2 shrink-0 rounded-full ${
              stage.state === 'done'
                ? 'bg-accent'
                : stage.state === 'current'
                  ? 'bg-primary'
                  : 'border border-border bg-transparent'
            }`}
          />
          <span className="font-sans text-eyebrow font-semibold uppercase leading-tight tracking-[0.1em] text-text/80 sm:text-[0.65rem] sm:tracking-[0.12em] sm:text-text/75">
            {stage.label}
          </span>
          <span className="ml-auto font-sans text-caption text-text/60 sm:sr-only">
            {stateText[stage.state]}
          </span>
        </li>
      ))}
    </ol>
  )
}

function VerificationBadge({ status }: { status?: 'pending' | 'verified' | string }) {
  const verified = status === 'verified'
  return (
    <span className={`badge ${verified ? 'badge--success' : ''}`}>
      <span className="badge__dot" />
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
  const stateTone =
    match?.state === 'both_accepted'
      ? 'badge--success'
      : match?.state === 'waiting_you'
        ? 'badge--warning'
        : ''
  return (
    <li className="flex flex-col gap-4 border-b border-border py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 font-sans text-caption text-text/72">
          Shared by {match?.shared_by_panjikar || 'Panjikar'}
        </p>
        <span className={`badge ${stateTone}`}>
          {match?.state ? stateText[match.state] || match.state : 'Proposed'}
        </span>
      </div>

      {details.length > 0 && (
        <ul className="m-0 list-disc pl-5 text-body leading-relaxed text-text/80">
          {details.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          className="btn-outline"
          onClick={onOpen}
          disabled={disabled}
          title={disabled ? 'Available after your registration is verified' : undefined}
        >
          View &amp; respond
        </button>
        {disabled && (
          <p className="m-0 max-w-[30ch] font-sans text-caption text-text/70">
            Full details unlock once your registration is verified.
          </p>
        )}
      </div>
    </li>
  )
}
