import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { safeNext, verifyPhoneHref } from "../lib/startRegistration";
import { useAuth } from "../context/useAuth";
import { AuthShell } from "./AuthShell";
import {
  changeEmail,
  fetchMe,
  resendVerification,
  verifyEmail,
} from "../api/auth";


const RESEND_COOLDOWN = 60;

function maskEmail(email: string): string {
  const [local = "", domain = ""] = email.split("@");
  if (!domain) return "***";
  return `${local.slice(0, 1)}***@${domain}`;
}

export function VerifyEmailPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get("token");
  const nextPath = safeNext(params.get("next"));
  const { emailVerified, setVerified } = useAuth();
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    token ? "loading" : "idle"
  );
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [meLoaded, setMeLoaded] = useState(false);
  const [meError, setMeError] = useState(false);
  const [meRetry, setMeRetry] = useState(0);
  // Whether the server requires phone verification (phase-2 toggle). Default
  // true so the legacy link path keeps its original behavior until /me loads.
  const [phoneRequired, setPhoneRequired] = useState(true);
  const [cooldown, setCooldown] = useState(0);
  const [sending, setSending] = useState(false);
  // Single-flight guard: rapid clicks must not fire parallel requests.
  // (React StrictMode double-invokes effects, not event handlers — this ref
  // covers double-clicks and keyboard+pointer duplicates instead.)
  const resendInFlight = useRef(false);
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [otpMode, setOtpMode] = useState(false);
  const [showChangeEmail, setShowChangeEmail] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [password, setPassword] = useState("");
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);
  const tokenVerificationStarted = useRef<string | null>(null);
  const accountAlreadyVerified = useRef(false);

  useEffect(() => {
    fetchMe()
      .then((me) => {
        accountAlreadyVerified.current = me.email_verified;
        setEmail(me.email);
        // Default the UI to whatever the server actually issues, so users
        // aren't told to click a link that was never sent. An explicit
        // ?token= link always forces link mode (old emailed links keep
        // working after the flag flips). The toggle still overrides both.
        if (!token) {
          setOtpMode(me.verification_method === "otp");
        }
        setMeLoaded(true);
        // Phone is a phase-2 step; only gate on it when the server says so.
        const needPhone = me.phone_verification_required !== false;
        setPhoneRequired(needPhone);
        // Verification order is email, then phone.
        if (me.email_verified) {
          navigate(
            me.phone_verified || !needPhone
              ? nextPath ?? "/"
              : verifyPhoneHref(nextPath),
            { replace: true }
          );
        }
      })
      // 401 (logged out / expired session) still routes to login; any
      // other failure (network, 5xx) shows an inline error with Retry so
      // the page never strands the user on a spinner or a wrong screen.
      .catch((err: any) =>
        err?.status === 401
          ? navigate("/login", { replace: true })
          : setMeError(true)
      );
  }, [navigate, token, meRetry, nextPath]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const doVerifyToken = useCallback(
    async (raw: string) => {
      setMessage("");
      try {
        await verifyEmail({ token: raw });
        setVerified();
        setStatus("success");
        setMessage(
          phoneRequired
            ? "Email verified. Taking you to phone verification…"
            : "Email verified. Welcome!"
        );
        setTimeout(
          () =>
            navigate(
              phoneRequired ? verifyPhoneHref(nextPath) : nextPath ?? "/",
              { replace: true }
            ),
          1200
        );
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
    [navigate, setVerified, phoneRequired, nextPath]
  );

  useEffect(() => {
    if (
      !token ||
      !meLoaded ||
      meError ||
      emailVerified ||
      accountAlreadyVerified.current ||
      tokenVerificationStarted.current === token
    ) {
      return;
    }
    tokenVerificationStarted.current = token;
    void doVerifyToken(token);
  }, [token, meLoaded, meError, emailVerified, doVerifyToken]);

  const handleResend = async () => {
    if (resendInFlight.current) return; // drop duplicate clicks/keys
    resendInFlight.current = true;
    setSending(true);
    setMessage("");
    try {
      const res = await resendVerification();
      setMessage(res.detail);
      setCooldown(RESEND_COOLDOWN);
    } catch (err: any) {
      const body = err?.body as {
        code?: string;
        retry_after?: number;
        retry_after_seconds?: number;
        detail?: string;
      } | undefined;
      const wait = body?.retry_after_seconds ?? body?.retry_after;
      if (err?.status === 429 && wait) {
        if (body?.code === "resend_daily_limit") {
          setMessage(`Daily resend limit reached. Try again in ${wait}s.`);
        } else {
          setMessage(`Please wait ${wait}s before requesting another code.`);
        }
        setCooldown(Math.min(wait, RESEND_COOLDOWN));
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
      setMessage(
        phoneRequired
          ? "Email verified. Taking you to phone verification…"
          : "Email verified. Welcome!"
      );
      setTimeout(
        () =>
          navigate(
            phoneRequired ? verifyPhoneHref(nextPath) : nextPath ?? "/",
            { replace: true }
          ),
        1200
      );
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
      setCooldown(RESEND_COOLDOWN);
    } catch (err: any) {
      setMessage(err?.body?.message ?? err?.body?.new_email?.[0] ?? "Could not change email.");
    }
  };

  // Load failure (network/5xx — not a 401, which routes to login above
  // via the effect): show an error with Retry instead of stranding the
  // user. Retry re-runs the /me/ fetch through the meRetry counter.
  if (meError) {
    return (
      <AuthShell>
        <p className="eyebrow">Verify your email</p>
        <h1 className="auth-title">Could not load your account</h1>
        <p className="form-error">
          We could not reach the server. Check your connection and try again.
          Nothing has been sent or lost.
        </p>
        <button
          type="button"
          className="btn-primary auth-submit"
          onClick={() => {
            setMeLoaded(false);
            setMeError(false);
            setMeRetry((c) => c + 1);
          }}
        >
          Try again
        </button>
      </AuthShell>
    );
  }

  // Neutral state until /me/ answers: never assume a mode (and its copy)
  // before the server has told us which one it issues.
  if (!meLoaded) {
    return (
      <AuthShell>
        <p className="eyebrow">Verify your email</p>
        <p className="auth-help">Checking your verification status…</p>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <p className="eyebrow">Verify your email</p>
      <h1 className="auth-title">Check your inbox</h1>
      <p className="auth-help">
        We sent a verification {otpMode ? "code" : "link"} to{" "}
        <strong>{email ? maskEmail(email) : "your email"}</strong>.{" "}
        {otpMode ? "Enter the 6-digit code below." : "Open the link to finish signing in."}
      </p>

      {status === "loading" && <p className="auth-help">Verifying…</p>}
      {status === "success" && <p className="form-ok">{message}</p>}
      {status === "error" && <p className="form-error">{message}</p>}
      {status === "idle" && message && <p className="auth-help">{message}</p>}

      {!otpMode && !token && (
        <p className="auth-help">
          No link open? Use resend below. A fresh link invalidates older ones.
        </p>
      )}

      <div className="auth-inline-actions">
        <button
          type="button"
          className="btn-outline"
          disabled={cooldown > 0 || sending}
          onClick={handleResend}
        >
          {sending
            ? "Sending…"
            : cooldown > 0
              ? `Resend in ${cooldown}s`
              : "Resend verification"}
        </button>
        {token && (
          <button
            type="button"
            className="btn-quiet"
            onClick={() => setOtpMode((m) => !m)}
          >
            {otpMode ? "Use email link instead" : "Enter a code instead"}
          </button>
        )}
      </div>

      {otpMode && (
        <form onSubmit={handleOtpSubmit}>
          <div className="otp-row" onPaste={handleOtpPaste}>
            {otp.map((d, i) => (
              <input
                key={i}
                ref={(el) => {
                  otpRefs.current[i] = el;
                }}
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
          <button type="submit" className="btn-primary auth-submit" disabled={otp.some((d) => !d)}>
            Verify code
          </button>
        </form>
      )}

      <div className="auth-switch">
        <button
          type="button"
          className="btn-quiet"
          onClick={() => setShowChangeEmail((s) => !s)}
        >
          Use a different email
        </button>
        <Link to="/">Back home</Link>
      </div>

      {showChangeEmail && (
        <form onSubmit={handleChangeEmail} className="auth-form">
          <div className="field">
            <label htmlFor="ve-new-email" className="label">
              New email
            </label>
            <input
              id="ve-new-email"
              type="email"
              className="input"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="ve-password" className="label">
              Current password (to confirm it is you)
            </label>
            <input
              id="ve-password"
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>
          <button type="submit" className="btn-primary auth-submit">
            Send verification to new address
          </button>
        </form>
      )}
    </AuthShell>
  );
}
