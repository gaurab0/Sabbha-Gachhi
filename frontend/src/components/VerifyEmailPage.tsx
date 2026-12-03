import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import {
  changeEmail,
  fetchMe,
  resendVerification,
  verifyEmail,
} from "../api/auth";

const RESEND_COOLDOWN_SECS = 60;

function maskEmail(email: string): string {
  const [local = "", domain = ""] = email.split("@");
  if (!domain) return "***";
  return `${local.slice(0, 1)}***@${domain}`;
}

export function VerifyEmailPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { emailVerified, setVerified } = useAuth();
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [meLoaded, setMeLoaded] = useState(false);
  const [meError, setMeError] = useState(false);
  const [meRetry, setMeRetry] = useState(0);
  const [phoneRequired, setPhoneRequired] = useState(true);
  const [cooldown, setCooldown] = useState(0);
  const [sending, setSending] = useState(false);
  const resendInFlight = useRef(false);
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [otpMode, setOtpMode] = useState(false);
  const [showChangeEmail, setShowChangeEmail] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [password, setPassword] = useState("");
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);
  const token = params.get("token");

  useEffect(() => {
    setMeError(false);
    fetchMe()
      .then((me) => {
        setEmail(me.email);
        if (!token) {
          setOtpMode(me.verification_method === "otp");
        }
        setMeLoaded(true);
        const needPhone = me.phone_verification_required !== false;
        setPhoneRequired(needPhone);
        if (me.email_verified) {
          navigate(me.phone_verified || !needPhone ? "/" : "/verify-phone", { replace: true });
        }
      })
      .catch((err: any) =>
        err?.status === 401
          ? navigate("/login", { replace: true })
          : setMeError(true)
      );
  }, [navigate, token, meRetry]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const doVerifyToken = useCallback(
    async (raw: string) => {
      setStatus("loading");
      setMessage("");
      try {
        await verifyEmail({ token: raw });
        setVerified();
        setStatus("success");
        setMessage(phoneRequired ? "Email verified. Taking you to phone verification…" : "Email verified. Welcome!");
        setTimeout(() => navigate(phoneRequired ? "/verify-phone" : "/", { replace: true }), 1200);
      } catch (err: any) {
        setStatus("error");
        const code = err?.body?.code as string | undefined;
        setMessage(
          code === "EXPIRED_TOKEN"
            ? "That link has expired. Request a new one below."
            : code === "INVALID_TOKEN"
              ? "That link is invalid or already used. Request a new one below."
              : "Verification failed. Please try again."
        );
      }
    },
    [navigate, setVerified, phoneRequired]
  );

  useEffect(() => {
    if (token) void doVerifyToken(token);
  }, [token, doVerifyToken]);

  const handleResend = async () => {
    if (resendInFlight.current) return;
    resendInFlight.current = true;
    setSending(true);
    setMessage("");
    try {
      const res = await resendVerification();
      setMessage(res.detail);
      setCooldown(RESEND_COOLDOWN_SECS);
    } catch (err: any) {
      const body = err?.body as { code?: string; retry_after?: number; retry_after_seconds?: number; detail?: string } | undefined;
      const wait = body?.retry_after_seconds ?? body?.retry_after;
      if (err?.status === 429 && wait) {
        setMessage(body?.code === "resend_daily_limit" ? `Daily resend limit reached. Try again in ${wait}s.` : `Please wait ${wait}s before requesting another code.`);
        setCooldown(Math.min(wait, RESEND_COOLDOWN_SECS));
      } else if (err?.status === 429) {
        setMessage("Too many requests. Please wait and try again.");
      } else if (err?.status === 503) {
        setMessage(body?.detail ?? "Email could not be sent. Please try again shortly.");
      } else {
        setMessage("Could not send right now. Please try again shortly.");
      }
    } finally {
      setSending(false);
      resendInFlight.current = false;
    }
  };

  const handleOtpChange = (i: number, v: string) => {
    const digit = v.replace(/\D/g, "").slice(-1);
    setOtp((prev) => {
      const next = [...prev];
      next[i] = digit;
      return next;
    });
    if (digit && i < 5) otpRefs.current[i + 1]?.focus();
  };

  const handleOtpKeyDown = (i: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[i] && i > 0) otpRefs.current[i - 1]?.focus();
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    const digits = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!digits) return;
    e.preventDefault();
    setOtp(digits.padEnd(6, "").split("").slice(0, 6));
    otpRefs.current[Math.min(digits.length, 5)]?.focus();
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    try {
      await verifyEmail({ code: otp.join("") });
      setVerified();
      setStatus("success");
      setMessage(phoneRequired ? "Email verified. Taking you to phone verification…" : "Email verified. Welcome!");
      setTimeout(() => navigate(phoneRequired ? "/verify-phone" : "/", { replace: true }), 1200);
    } catch (err: any) {
      setStatus("error");
      const code = err?.body?.code as string | undefined;
      setMessage(
        code === "too_many_attempts"
          ? "Too many wrong attempts. Request a new code below."
          : code === "expired"
            ? "That code has expired. Request a new one below."
            : code === "not_found"
              ? "No active code found. Request a new one below."
              : "Invalid code. Check and try again."
      );
    }
  };

  const handleChangeEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    try {
      const res = await changeEmail(newEmail, password);
      setMessage(`${res.message} (${res.pending_email_masked})`);
      setEmail(newEmail);
      setShowChangeEmail(false);
      setCooldown(RESEND_COOLDOWN_SECS);
    } catch (err: any) {
      setMessage(err?.body?.message ?? err?.body?.new_email?.[0] ?? "Could not change email.");
    }
  };

  if (emailVerified) {
    navigate(phoneRequired ? "/verify-phone" : "/", { replace: true });
    return null;
  }

  if (meError) {
    return (
      <div className="auth-shell">
        <Link to="/" className="auth-shell__back">
          <span aria-hidden="true">←</span>
          <span>Back to home</span>
        </Link>
        <header className="auth-shell__header column column--auth">
          <div className="auth-shell__mark" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3c-1.5 3-4.5 6-4.5 9a4.5 4.5 0 0 0 9 0c0-3-3-6-4.5-9z" />
            </svg>
          </div>
          <div>
            <p className="auth-shell__kicker">Saurath Sabha Gachhi</p>
            <p className="auth-shell__subtle">Email verification</p>
          </div>
        </header>
        <main className="auth-card column column--auth">
          <header className="auth-card__header">
            <p className="eyebrow eyebrow--left">Verify your email</p>
            <h1 className="auth-card__title">Couldn&rsquo;t load your account</h1>
            <p className="auth-card__lead">
              We couldn&rsquo;t reach the server. Check your connection and try again.
            </p>
          </header>
          <button type="button" className="btn-primary" onClick={() => setMeRetry((c) => c + 1)}>
            Retry
          </button>
        </main>
      </div>
    );
  }

  if (!meLoaded) {
    return (
      <div className="auth-shell">
        <header className="auth-shell__header column column--auth">
          <div className="auth-shell__mark" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3c-1.5 3-4.5 6-4.5 9a4.5 4.5 0 0 0 9 0c0-3-3-6-4.5-9z" />
            </svg>
          </div>
          <div>
            <p className="auth-shell__kicker">Saurath Sabha Gachhi</p>
            <p className="auth-shell__subtle">Checking verification status…</p>
          </div>
        </header>
        <main className="auth-card column column--auth">
          <p className="text-body text-text/70">Checking your verification status…</p>
        </main>
      </div>
    );
  }

  return (
    <div className="auth-shell">
      <Link to="/" className="auth-shell__back">
        <span aria-hidden="true">←</span>
        <span>Back to home</span>
      </Link>
      <header className="auth-shell__header column column--auth">
        <div className="auth-shell__mark" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3c-1.5 3-4.5 6-4.5 9a4.5 4.5 0 0 0 9 0c0-3-3-6-4.5-9z" />
          </svg>
        </div>
        <div>
          <p className="auth-shell__kicker">Saurath Sabha Gachhi</p>
          <p className="auth-shell__subtle">Email verification</p>
        </div>
      </header>
      <main className="auth-card column column--auth">
        <header className="auth-card__header">
          <p className="eyebrow eyebrow--left">Verify your email</p>
          <h1 className="auth-card__title">Check your inbox</h1>
          <p className="auth-card__lead">
            We sent a verification {otpMode ? "code" : "link"} to{" "}
            <strong>{email ? maskEmail(email) : "your email"}</strong>.{" "}
            {otpMode ? "Enter the 6-digit code below." : "Open the link to finish signing in."}
          </p>
        </header>

        {status === "loading" && (
          <p className="text-body text-text/70 mb-4" role="status">Verifying…</p>
        )}
        {status === "success" && (
          <div className="alert alert--success mb-4" role="status" id="email-verify-status">
            <p className="m-0 text-body">{message}</p>
          </div>
        )}
        {status === "error" && (
          <div className="alert alert--subtle mb-4" role="alert" id="email-verify-status">
            <p className="field-error m-0">{message}</p>
          </div>
        )}
        {status === "idle" && message && (
          <p className="text-body text-text/70 mb-4" role="status" id="email-verify-status">{message}</p>
        )}

        {!otpMode && !token && (
          <p className="text-body text-text/70 mb-6">No link open? Use resend below — a fresh link invalidates older ones.</p>
        )}

        <div className="flex flex-wrap items-center gap-3 mb-6">
          <button type="button" className="btn-primary" disabled={cooldown > 0 || sending} onClick={handleResend}>
            {sending ? "Sending…" : cooldown > 0 ? `Resend in ${cooldown}s` : "Resend verification"}
          </button>
          {token && (
            <button type="button" className="btn-ghost" onClick={() => setOtpMode((m) => !m)}>
              {otpMode ? "Use email link instead" : "Enter a code instead"}
            </button>
          )}
        </div>

        {otpMode && (
          <form onSubmit={handleOtpSubmit} className="mb-6">
            <div
              className="flex flex-wrap gap-1.5 sm:gap-2 mb-4"
              role="group"
              aria-label="6-digit verification code"
              aria-describedby="email-verify-status"
              onPaste={handleOtpPaste}
            >
              {otp.map((d, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    otpRefs.current[i] = el;
                  }}
                  className="input w-10 h-12 text-center text-base sm:w-12 sm:h-14 sm:text-lg"
                  inputMode="numeric"
                  autoComplete={i === 0 ? "one-time-code" : "off"}
                  maxLength={1}
                  value={d}
                  onChange={(e) => handleOtpChange(i, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(i, e)}
                  aria-label={`Digit ${i + 1}`}
                />
              ))}
            </div>
            <button type="submit" className="btn-primary" disabled={otp.some((d) => !d)}>
              Verify code
            </button>
          </form>
        )}

        <div className="form-row">
          <button type="button" className="btn-subtle" onClick={() => setShowChangeEmail((s) => !s)}>
            Use a different email
          </button>
          <Link to="/" className="btn-subtle">
            Back home
          </Link>
        </div>

        {showChangeEmail && (
          <form onSubmit={handleChangeEmail} className="form-grid mt-6">
            <div>
              <label className="label" htmlFor="ve-new-email">New email</label>
              <input id="ve-new-email" className="input" type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} required />
            </div>
            <div>
              <label className="label" htmlFor="ve-password">Current password (to confirm it&apos;s you)</label>
              <input id="ve-password" className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
            </div>
            <button type="submit" className="btn-primary w-full sm:w-auto">
              Send verification to new address
            </button>
          </form>
        )}
      </main>
    </div>
  );
}

