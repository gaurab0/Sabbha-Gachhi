import { useCallback, useEffect, useRef, useState } from 'react'
import Modal from './Modal'
import { resolveMediaUrl } from '../api/client'
import { fetchMatchContact, respondToMatchProposal } from '../api/registration'
import type { MatchContactResponse, MatchProposalResponse } from '../api/registration'

interface MatchDetailsModalProps {
  matchId: string
  /** Summary already on the status card (shared facts, state, panjikar line). */
  summary: MatchProposalResponse
  onClose: () => void
  /** Lets the status card refresh its label/state after a response. */
  onResponded: (updated: MatchProposalResponse) => void
}

const STATE_LABEL: Record<string, string> = {
  waiting_you: 'Waiting on your response',
  waiting_other: 'Waiting on the other family',
  both_accepted: 'Both families have accepted',
  declined: 'This proposal was declined',
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Fallback for older browsers / non-secure contexts.
    try {
      const area = document.createElement('textarea')
      area.value = text
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      const ok = document.execCommand('copy')
      document.body.removeChild(area)
      return ok
    } catch {
      return false
    }
  }
}

export default function MatchDetailsModal({
  matchId,
  summary,
  onClose,
  onResponded,
}: MatchDetailsModalProps) {
  const [proposal, setProposal] = useState<MatchProposalResponse>(summary)
  const [contact, setContact] = useState<MatchContactResponse | null>(null)
  const [contactLoading, setContactLoading] = useState(true)
  const [contactError, setContactError] = useState(false)
  const [working, setWorking] = useState(false)
  const [confirmingDecline, setConfirmingDecline] = useState(false)
  const [photoFailed, setPhotoFailed] = useState(false)
  const [imgLoaded, setImgLoaded] = useState(false)
  const [enlarged, setEnlarged] = useState(false)
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null)
  const copyTimer = useRef<number | null>(null)

  // A fresh contact payload means a possibly-new photo: re-attempt loading it.
  const applyContact = useCallback((data: MatchContactResponse) => {
    setPhotoFailed(false)
    setImgLoaded(false)
    setContact(data)
  }, [])

  const loadContact = useCallback(() => {
    setContactLoading(true)
    setContactError(false)
    // Contact details live in component state only: fetched on demand,
    // never cached in localStorage, never logged.
    fetchMatchContact(matchId)
      .then(applyContact)
      .catch(() => setContactError(true))
      .finally(() => setContactLoading(false))
  }, [matchId, applyContact])

  useEffect(() => {
    // The /contact/ endpoint succeeds for any verified user — it returns the
    // candidate photo immediately, and email/phone once both families accept.
    // The `cancelled` flag handles React StrictMode's double-mount correctly:
    // the first fetch is cancelled on unmount, then the remount fires a fresh
    // one that resolves normally. Do NOT add a ref-guard here — it prevents
    // the remount fetch from running, leaving contactLoading stuck at true.
    let cancelled = false
    fetchMatchContact(matchId)
      .then((data) => {
        if (!cancelled) applyContact(data)
      })
      .catch(() => {
        if (!cancelled) setContactError(true)
      })
      .finally(() => {
        if (!cancelled) setContactLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [matchId, applyContact])

  useEffect(() => {
    const timer = copyTimer.current
    return () => {
      if (timer !== null) window.clearTimeout(timer)
    }
  }, [])

  const handleCopy = async (field: 'email' | 'phone', value: string) => {
    const ok = await copyText(value)
    if (!ok) return
    setCopiedField(field)
    if (copyTimer.current !== null) window.clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => setCopiedField(null), 1600)
  }

  const [respondError, setRespondError] = useState(false)
  const doRespond = async (action: 'accept' | 'decline') => {
    setRespondError(false)
    const before = proposal
    setWorking(true)
    try {
      const updated = await respondToMatchProposal(matchId, action)
      setProposal(updated)
      onResponded(updated)
      setConfirmingDecline(false)
      void loadContact()
    } catch {
      setProposal(before)
      setRespondError(true)
    } finally {
      setWorking(false)
    }
  }

  const showPhoto = Boolean(contact && contact.photo_url && !photoFailed)
  const photoSrc = resolveMediaUrl(contact?.photo_url)

  return (
    <Modal labelledBy="match-details-title" onClose={onClose}>
      <div className="modal-head">
        <div>
          <p className="eyebrow">Proposed match</p>
          <h2 id="match-details-title" className="modal-title">
            {summary.shared_by_panjikar ? `Shared by ${summary.shared_by_panjikar}` : 'Shared by your panjikar'}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close details"
          className="modal-close"
        >
          ✕
        </button>
      </div>

      {/* Photo: skeleton while loading, avatar fallback, enlarge on click. */}
      <div className="modal-photo">
        {contactLoading ? (
          <div
            className="photo-skeleton"
            role="status"
            aria-label="Loading photo"
          />
        ) : showPhoto ? (
          <button
            type="button"
            onClick={() => setEnlarged(true)}
            className="photo-zoom"
            aria-label="Enlarge candidate photo"
          >
            {!imgLoaded && (
              <span
                className="photo-skeleton photo-skeleton--overlay"
                role="status"
                aria-label="Loading photo"
              />
            )}
            <img
              src={photoSrc}
              alt="Photo of proposed match"
              loading="lazy"
              onLoad={() => setImgLoaded(true)}
              onError={() => setPhotoFailed(true)}
              className={imgLoaded ? "photo-thumb" : "photo-thumb photo-thumb--loading"}
            />
          </button>
        ) : (
          <div
            className="photo-placeholder"
            role="img"
            aria-label="No photo provided — placeholder avatar"
          >
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4 3.5-6.5 8-6.5s8 2.5 8 6.5" />
            </svg>
            <span>No photo</span>
          </div>
        )}
      </div>

      {enlarged && showPhoto && (
        <div
          className="photo-lightbox"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setEnlarged(false)
          }}
        >
          <div className="photo-lightbox__panel">
            <img
              src={photoSrc}
              alt="Photo of proposed match, enlarged"
              className="max-h-[75vh] max-w-[85vw] object-contain"
            />
            <button
              type="button"
              onClick={() => setEnlarged(false)}
              aria-label="Close enlarged photo"
              className="photo-lightbox__close"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <ul className="modal-facts">
        {proposal.shared_details.map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ul>


      {/* Contact: photo is available immediately; email/phone unlock once both families accept. */}
      <div className="modal-box">
        <p className="modal-box__label">Contact details</p>
        {contactLoading ? (
          <div className="modal-skeleton" role="status" aria-label="Loading contact details">
            <div className="photo-skeleton photo-skeleton--line" />
            <div className="photo-skeleton photo-skeleton--line" />
          </div>
        ) : contactError && !contact ? (
          <div>
            <p className="modal-muted">
              Couldn't load contact details. Check your connection and try again.
            </p>
            <button type="button" className="btn-outline" onClick={() => void loadContact()}>
              Retry
            </button>
          </div>
        ) : (
          <>
            <ContactRow
              label="Email"
              value={contact?.email ?? ''}
              hrefPrefix="mailto:"
              copied={copiedField === 'email'}
              onCopy={() => contact?.email && void handleCopy('email', contact.email)}
            />
            <ContactRow
              label="Phone"
              value={contact?.phone ?? ''}
              hrefPrefix="tel:"
              copied={copiedField === 'phone'}
              onCopy={() => contact?.phone && void handleCopy('phone', contact.phone)}
            />
            {proposal.state !== 'both_accepted' && (
              <p className="modal-muted modal-muted--small">
                {proposal.state === 'waiting_you'
                  ? 'Full contact details will be shared once both families accept.'
                  : proposal.state === 'waiting_other'
                  ? 'Full contact details will be shared once the other family responds.'
                  : null}
              </p>
            )}
            {proposal.state === 'both_accepted' && (
              <p className="modal-muted modal-muted--small">
                Please keep these details private and use them respectfully.
              </p>
            )}
          </>
        )}
      </div>

      <div className="modal-state">
        <span>
          {STATE_LABEL[proposal.state] ?? proposal.state}
        </span>
      </div>

      {respondError && (
        <p className="form-error" role="alert">
          That didn't go through. Check your connection and try again.
        </p>
      )}

      {proposal.state === 'waiting_you' && !confirmingDecline && (
        <div className="modal-actions">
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
            onClick={() => void doRespond('accept')}
            disabled={working}
          >
            {working ? 'Recording…' : 'Accept'}
          </button>
        </div>
      )}

      {proposal.state === 'waiting_you' && confirmingDecline && (
        <div className="letter-confirm">
          <p>
            This will decline the proposal. The other family will only be told
            that it did not move forward. Nothing more.
          </p>
          <div className="modal-actions">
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
              onClick={() => void doRespond('decline')}
              disabled={working}
            >
              {working ? 'Recording…' : 'Yes, decline'}
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}

function ContactRow({
  label,
  value,
  hrefPrefix,
  copied,
  onCopy,
}: {
  label: string
  value: string
  hrefPrefix: 'mailto:' | 'tel:'
  copied: boolean
  onCopy: () => void
}) {
  if (!value) {
    return (
      <div className="contact-row">
        <span className="contact-row__label">{label}</span>
        <span className="contact-row__value contact-row__value--muted">Not provided</span>
      </div>
    )
  }
  return (
    <div className="contact-row">
      <span className="contact-row__label">{label}</span>
      <span className="contact-row__value">
        <a
          href={`${hrefPrefix}${value}`}
          className="contact-row__link"
        >
          {value}
        </a>
        <button
          type="button"
          onClick={onCopy}
          aria-label={`Copy ${label.toLowerCase()}`}
          className="contact-row__copy"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </span>
    </div>
  )
}
