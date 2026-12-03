import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import {
  changePhone,
  fetchMe,
  resendPhoneOtp,
  startPhoneVerification,
  verifyPhone,
} from "../api/auth";

const COUNTRIES = [
  { iso: "IN", name: "India", dial: "+91" },
  { iso: "NP", name: "Nepal", dial: "+977" },
  { iso: "BD", name: "Bangladesh", dial: "+880" },
  { iso: "AE", name: "UAE", dial: "+971" },
  { iso: "QA", name: "Qatar", dial: "+974" },
  { iso: "SA", name: "Saudi Arabia", dial: "+966" },
  { iso: "MY", name: "Malaysia", dial: "+60" },
  { iso: "GB", name: "UK", dial: "+44" },
  { iso: "US", name: "USA", dial: "+1" },
  { iso: "AU", name: "Australia", dial: "+61" },
];

const RESEND_COOLDOWN = 60;
const OTP_EXPIRY_SECONDS = 5 * 60;

export function PhoneVerifyPage() {
  const navigate = useNavigate();
  const { emailVerified, phoneVerified, setPhoneVerified } = useAuth();
  const [step, setStep] = useState<"number" | "code">("number");
  const [country, setCountry] = useState("IN");
  const [national, setNational] = useState("");
  const [masked, setMasked] = useState("");
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [expiresIn, setExpiresIn] = useState(0);
  const [channel, setChannel] = useState<"sms" | "whatsapp" | "voice">("sms");
  const [showChange, setShowChange] = useState(false);
  const [newCountry, setNewCountry] = useState("NP");
  const [newNational, setNewNational] = useState("");
  const [password, setPassword] = useState("");
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    fetchMe()
      .then((me) => {
        if (!me.email_verified) {
          navigate("/verify-email", { replace: true });
          return;
        }
        if (me.phone_verified) {
          navigate("/", { replace: true });
          return;
        }
        if (me.phone_masked) {
          setMasked(me.phone_masked);
          setStep("code");
        }
      })
      .catch(() => navigate("/login", { replace: true }));
  }, [navigate]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  useEffect(() => {
    if (expiresIn <= 0) return;
    const t = setTimeout(() => setExpiresIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [expiresIn]);

  if (phoneVerified) {
    navigate("/", { replace: true });
    return null;
  }

  const startWith = async (iso: string, nat: string, ch: typeof channel) => {
    setStatus("loading");
    setMessage("");
    try {
      await startPhoneVerification({ country_code: iso, national_number: nat, channel: ch });
      setStep("code");
      setCooldown(RESEND_COOLDOWN);
      setExpiresIn(OTP_EXPIRY_SECONDS);
      setStatus("idle");
      setMessage("Code sent. It expires in 5 minutes.");
    } catch (err: any) {
      setStatus("error");
      const code = err?.body?.code as string | undefined;
      setMessage(
        code === "COUNTRY_NOT_SUPPORTED"
          ? "Phone numbers from this country aren't supported yet."
          : code === "INVALID_NUMBER"
            ? "That doesn't look like a valid mobile number. Check and try again."
            : code === "LINE_TYPE_BLOCKED"
              ? (err.body?.message as string) ?? "This number type isn't accepted. Use a mobile number."
              : code === "RATE_LIMITED"
                ? "Too many requests. Try again later."
                : (err?.body?.message as string) ?? "Could not send the code. Try again."
      );
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    try {
      const res = await verifyPhone(otp.join(""));
      setPhoneVerified();
      setMasked(res.phone_masked);
      setStatus("success");
      setMessage("Phone verified. Taking you to the app…");
      setTimeout(() => navigate("/", { replace: true }), 1200);
    } catch (err: any) {
      setStatus("error");
      const code = err?.body?.code as string | undefined;
      setMessage(
        code === "OTP_LOCKED"
          ? "Too many wrong attempts. Request a new code below."
          : code === "EXPIRED_CODE"
            ? "That code has expired. Request a new one below."
            : "Wrong code. Check and try again."
      );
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

  const handleResend = async (ch: typeof channel) => {
    setChannel(ch);
    setMessage("");
    try {
      await resendPhoneOtp(ch);
      setCooldown(RESEND_COOLDOWN);
      setExpiresIn(OTP_EXPIRY_SECONDS);
      setMessage(ch === "sms" ? "Code re-sent." : `Code re-sent via ${ch === "voice" ? "call" : "WhatsApp"}.`);
    } catch (err: any) {
      const code = err?.body?.code as string | undefined;
      setMessage(
        code === "RATE_LIMITED"
          ? "Too many requests. Try again later."
          : code === "CAPTCHA_REQUIRED"
            ? "Additional verification needed — please try again shortly."
            : "Could not re-send right now. Try again shortly."
      );
    }
  };

  const handleChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    try {
      const res = await changePhone({ country_code: newCountry, national_number: newNational }, password);
      setMessage(`${res.message} (${res.pending_phone_masked})`);
      setStep("code");
      setCooldown(RESEND_COOLDOWN);
      setExpiresIn(OTP_EXPIRY_SECONDS);
      setShowChange(false);
    } catch (err: any) {
      setMessage(err?.body?.message ?? "Could not change number.");
    }
  };

  const expText = expiresIn > 0 ? `Code expires in ${Math.floor(expiresIn / 60)}:${String(expiresIn % 60).padStart(2, "0")}` : "Code expired — request a new one.";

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
          <p className="auth-shell__subtle">Phone verification</p>
        </div>
      </header>
      <main className="auth-card column column--auth">
        <header className="auth-card__header">
          <p className="eyebrow eyebrow--left">Verify your phone</p>
          <h1 className="auth-card__title">Secure your account</h1>
          <p className="auth-card__lead">We use a quick phone check to help keep introductions private and accountable.</p>
        </header>

        <div className="flex flex-wrap gap-2 mb-6">
          <span className={`badge ${emailVerified ? "badge--success" : ""}`}>
            <span className="badge__dot" />
            Email {emailVerified ? "verified" : "pending"}
          </span>
          <span className={`badge ${phoneVerified ? "badge--success" : "badge--warning"}`}>
            <span className="badge__dot" />
            Phone {phoneVerified ? "verified" : "pending"}
          </span>
        </div>

        {step === "number" && (
          <>
            {status === "error" && (
              <div className="alert alert--subtle mb-4" role="alert" id="phone-verify-status">
                <p className="field-error m-0">{message}</p>
              </div>
            )}
            <div className="form-grid">
              <div>
                <label className="label" htmlFor="vp-country">Country</label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <select id="vp-country" className="select sm:max-w-[220px]" value={country} onChange={(e) => setCountry(e.target.value)}>
                    {COUNTRIES.map((c) => (
                      <option key={c.iso} value={c.iso}>
                        {c.name} ({c.dial})
                      </option>
                    ))}
                  </select>
                  <input
                    id="vp-national"
                    className="input"
                    inputMode="tel"
                    autoComplete="tel-national"
                    placeholder="e.g. 9812345678"
                    value={national}
                    onChange={(e) => setNational(e.target.value.replace(/[^\d+\s]/g, ""))}
                    aria-label="Phone number without country code"
                  />
                </div>
              </div>
              <button type="button" className="btn-primary w-full sm:w-auto" disabled={status === "loading" || !national.trim()} onClick={() => void startWith(country, national.trim(), "sms")}>
                {status === "loading" ? (
                  <span className="flex items-center gap-2">
                    <span className="spinner" aria-hidden="true" />
                    Sending…
                  </span>
                ) : (
                  "Send code"
                )}
              </button>
            </div>
          </>
        )}

        {step === "code" && (
          <>
            <p className="text-body text-text/75 mb-4">
              Code sent{masked ? <> to <strong>{masked}</strong></> : ""}. <span className="text-text/70">{expText}</span>
            </p>
            {status === "success" && (
              <div className="alert alert--success mb-4" role="status" id="phone-verify-status">
                <p className="m-0 text-body">{message}</p>
              </div>
            )}
            {status === "error" && (
              <div className="alert alert--subtle mb-4" role="alert" id="phone-verify-status">
                <p className="field-error m-0">{message}</p>
              </div>
            )}
            {status === "idle" && message && (
              <p className="text-body text-text/70 mb-4" role="status" id="phone-verify-status">{message}</p>
            )}
            <form onSubmit={handleOtpSubmit} className="mb-6">
              <div
                className="flex flex-wrap gap-1.5 sm:gap-2 mb-4"
                role="group"
                aria-label="6-digit verification code"
                aria-describedby="phone-verify-status"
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
                    autoComplete="one-time-code"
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
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <button type="button" className="btn-ghost" disabled={cooldown > 0} onClick={() => void handleResend("sms")}>
                {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
              </button>
              <button type="button" className="btn-ghost" disabled={cooldown > 0} onClick={() => void handleResend("voice")}>
                Call me
              </button>
              <button type="button" className="btn-ghost" disabled={cooldown > 0} onClick={() => void handleResend("whatsapp")}>
                WhatsApp
              </button>
            </div>
            <div className="form-row">
              <button type="button" className="btn-subtle" onClick={() => { setStep("number"); setShowChange(false); }}>
                Change number
              </button>
              <Link to="/" className="btn-subtle">
                Back home
              </Link>
            </div>
            <div className="mt-4">
              <button type="button" className="btn-subtle" onClick={() => setShowChange((s) => !s)}>
                Move to a new number (needs password)
              </button>
            </div>
            {showChange && (
              <form onSubmit={handleChange} className="form-grid mt-6">
                <div>
                  <label className="label" htmlFor="vp-new-country">New number</label>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <select id="vp-new-country" className="select sm:max-w-[220px]" value={newCountry} onChange={(e) => setNewCountry(e.target.value)}>
                      {COUNTRIES.map((c) => (
                        <option key={c.iso} value={c.iso}>
                          {c.name} ({c.dial})
                        </option>
                      ))}
                    </select>
                    <input className="input" inputMode="tel" value={newNational} onChange={(e) => setNewNational(e.target.value.replace(/[^\d+\s]/g, ""))} required />
                  </div>
                </div>
                <div>
                  <label className="label" htmlFor="vp-password">Current password</label>
                  <input id="vp-password" className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
                </div>
                <button type="submit" className="btn-primary w-full sm:w-auto">
                  Send code to new number
                </button>
              </form>
            )}
          </>
        )}
      </main>
    </div>
  );
}
