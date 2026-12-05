import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { safeNext, verifyEmailHref } from "../lib/startRegistration";
import { useAuth } from "../context/useAuth";
import { AuthShell } from "./AuthShell";
import {
  changePhone,
  fetchMe,
  resendPhoneOtp,
  startPhoneVerification,
  verifyPhone,
} from "../api/auth";


// Indicative client list only — the server allow-list (PHONE_ALLOWED_COUNTRIES)
// is authoritative; unsupported picks fail with a clear message.
const COUNTRIES = [
  { iso: "NP", name: "Nepal", dial: "+977" },
  { iso: "IN", name: "India", dial: "+91" },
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
  const [searchParams] = useSearchParams();
  const nextPath = safeNext(searchParams.get("next"));
  const { emailVerified, phoneVerified, setPhoneVerified } = useAuth();
  const [step, setStep] = useState<"number" | "code">("number");
  const [country, setCountry] = useState("NP");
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
          navigate(verifyEmailHref(nextPath), { replace: true });
          return;
        }
        if (me.phone_verified) {
          navigate(nextPath ?? "/", { replace: true });
          return;
        }
        if (me.phone_masked) {
          setMasked(me.phone_masked);
          setStep("code");
        }
      })
      .catch(() => navigate("/login", { replace: true }));
  }, [navigate, nextPath]);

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
      setTimeout(() => navigate(nextPath ?? "/", { replace: true }), 1200);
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
      const res = await changePhone(
        { country_code: newCountry, national_number: newNational },
        password
      );
      setMessage(`${res.message} (${res.pending_phone_masked})`);
      setStep("code");
      setCooldown(RESEND_COOLDOWN);
      setExpiresIn(OTP_EXPIRY_SECONDS);
      setShowChange(false);
    } catch (err: any) {
      setMessage(err?.body?.message ?? "Could not change number.");
    }
  };

  const expText =
    expiresIn > 0
      ? `Code expires in ${Math.floor(expiresIn / 60)}:${String(expiresIn % 60).padStart(2, "0")}`
      : "Code expired — request a new one.";

  return (
    <AuthShell>
      <p className="eyebrow">Verify your phone</p>
      <h1 className="auth-title">Secure your account</h1>
      <div className="vp-badges" aria-label="Verification status">
        <span className="vp-badge" data-on={String(!!emailVerified)}>
          Email {emailVerified ? "✓ verified" : "… pending"}
        </span>
        <span className="vp-badge" data-on={String(!!phoneVerified)}>
          Phone {phoneVerified ? "✓ verified" : "… pending"}
        </span>
      </div>

        {step === "number" && (
          <>
            <p className="auth-help">
              Enter the mobile number you control. We&apos;ll text you a 6-digit code
              (valid 5 minutes).
            </p>
            {status === "error" && <p className="form-error">{message}</p>}
            <div className="field">
              <label htmlFor="vp-country">Country</label>
              <div className="phone-row">
                <select
                  id="vp-country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.iso} value={c.iso}>
                      {c.name} ({c.dial})
                    </option>
                  ))}
                </select>
                <input
                  id="vp-national"
                  inputMode="tel"
                  autoComplete="tel-national"
                  placeholder="e.g. 9812345678"
                  value={national}
                  onChange={(e) => setNational(e.target.value.replace(/[^\d+\s]/g, ""))}
                  aria-label="Phone number without country code"
                />
              </div>
            </div>
            <button
              type="button"
              className="btn-primary"
              disabled={status === "loading" || !national.trim()}
              onClick={() => void startWith(country, national.trim(), "sms")}
            >
              {status === "loading" ? "Sending…" : "Send code"}
            </button>
          </>
        )}

        {step === "code" && (
          <>
            <p className="auth-help">
              Code sent{masked ? <> to <strong>{masked}</strong></> : ""}.{" "}
              <span className="auth-help">{expText}</span>
            </p>
            {status === "success" && <p className="form-ok">{message}</p>}
            {status === "error" && <p className="form-error">{message}</p>}
            {status === "idle" && message && <p className="auth-help">{message}</p>}
            <form onSubmit={handleOtpSubmit}>
              <div className="otp-row" onPaste={handleOtpPaste}>
                {otp.map((d, i) => (
                  <input
                    key={i}
                    ref={(el) => {
                      otpRefs.current[i] = el;
                    }}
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
            <div className="auth-inline-actions">
              <button
                type="button"
                className="btn-quiet"
                disabled={cooldown > 0}
                onClick={() => void handleResend("sms")}
              >
                {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
              </button>
              <button
                type="button"
                className="btn-quiet"
                disabled={cooldown > 0}
                onClick={() => void handleResend("voice")}
                title="Receive the code by automated call"
              >
                Call me
              </button>
              <button
                type="button"
                className="btn-quiet"
                disabled={cooldown > 0}
                onClick={() => void handleResend("whatsapp")}
                title="Receive the code on WhatsApp"
              >
                WhatsApp
              </button>
            </div>
            <div className="auth-inline-actions">
              <button
                type="button"
                className="btn-quiet"
                onClick={() => {
                  setStep("number");
                  setShowChange(false);
                }}
              >
                Change number
              </button>
              <Link to="/" className="auth-help">
                Back home
              </Link>
            </div>
            <div className="auth-inline-actions">
              <button
                type="button"
                className="btn-quiet"
                onClick={() => setShowChange((s) => !s)}
              >
                Move to a new number (needs password)
              </button>
            </div>
            {showChange && (
              <form onSubmit={handleChange} className="auth-form">
                <div className="field">
                  <label htmlFor="vp-new-country">New number</label>
                  <div className="phone-row">
                    <select
                      id="vp-new-country"
                      value={newCountry}
                      onChange={(e) => setNewCountry(e.target.value)}
                    >
                      {COUNTRIES.map((c) => (
                        <option key={c.iso} value={c.iso}>
                          {c.name} ({c.dial})
                        </option>
                      ))}
                    </select>
                    <input
                      inputMode="tel"
                      value={newNational}
                      onChange={(e) => setNewNational(e.target.value.replace(/[^\d+\s]/g, ""))}
                      required
                    />
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="vp-password">Current password</label>
                  <input
                    id="vp-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                </div>
                <button type="submit" className="btn-primary">
                  Send code to new number
                </button>
              </form>
            )}
          </>
        )}
    </AuthShell>
  );
}
