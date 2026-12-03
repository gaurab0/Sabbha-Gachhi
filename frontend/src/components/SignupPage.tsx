import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import {
  INVITATION_HINT,
  isKnownInvitationCode,
  normalizeInvitationCode,
} from "../lib/invitation";
import { AuthSplit } from "./AuthSplit";
import { PasswordInput } from "./PasswordInput";

export function SignupPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isAuthenticated, signup } = useAuth();

  const requestedCode = normalizeInvitationCode(searchParams.get("code") ?? "");
  const [step, setStep] = useState<"invite" | "account">(() =>
    isKnownInvitationCode(requestedCode) ? "account" : "invite",
  );
  const [inviteCode, setInviteCode] = useState(requestedCode);
  const [inviteError, setInviteError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const clearError = () => {
    if (error) setError("");
  };

  const handleInvitation = (event: React.FormEvent) => {
    event.preventDefault();
    const code = normalizeInvitationCode(inviteCode);
    if (!isKnownInvitationCode(code)) {
      setInviteError(
        "That invitation code isn't recognised. Ask your sponsor or panjikar to confirm it.",
      );
      return;
    }
    setInviteCode(code);
    setInviteError("");
    setStep("account");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const verified = await signup(email, password);
      navigate(verified ? "/" : "/verify-email", { replace: true });
    } catch (err: any) {
      const body = err?.body as Record<string, string[]> | undefined;
      if (body?.email?.length) {
        setError(body.email[0]);
      } else if (body?.password?.length) {
        setError(body.password[0]);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (step === "invite") {
    return (
      <AuthSplit>
        <div className="auth-card">
          <header className="auth-card__header">
            <p className="eyebrow eyebrow--left">Invitation only</p>
            <h1 className="auth-card__title">Your family&rsquo;s invitation</h1>
            <p className="auth-card__lead">
              Sabha Gachhi does not accept public sign-ups. Enter the code your
              sponsor or panjikar gave you to open a private account.
            </p>
          </header>

          <form onSubmit={handleInvitation} className="form-grid">
            <div>
              <label className="label" htmlFor="invite-code">
                Invitation code
              </label>
              <input
                id="invite-code"
                className="input font-sans uppercase tracking-[0.12em]"
                value={inviteCode}
                onChange={(event) => {
                  setInviteCode(normalizeInvitationCode(event.target.value));
                  if (inviteError) setInviteError("");
                }}
                placeholder="SABHA-0000"
                autoComplete="one-time-code"
                autoCapitalize="characters"
                spellCheck={false}
                required
                aria-invalid={inviteError ? true : undefined}
                aria-describedby="invite-hint invite-error"
              />
              <p id="invite-hint" className="field-hint">
                {INVITATION_HINT}
              </p>
              {inviteError && (
                <p id="invite-error" className="field-error" role="alert">
                  {inviteError}
                </p>
              )}
            </div>

            <button type="submit" className="btn-primary w-full">
              Continue
            </button>
          </form>

          <div className="form-row mt-8">
            <p className="text-body text-text/70">
              No code yet?{" "}
              <Link to="/request-invite" className="text-link">
                Request an invitation
              </Link>
            </p>
            <Link to="/login" className="btn-subtle">
              I already have an account
            </Link>
          </div>
        </div>
      </AuthSplit>
    );
  }

  return (
    <AuthSplit>
      <div className="auth-card">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <span className="badge badge--success">
            <span className="badge__dot" />
            Invited &middot; {inviteCode}
          </span>
          <button
            type="button"
            className="btn-subtle"
            onClick={() => {
              setStep("invite");
              setError("");
            }}>
            Use a different code
          </button>
        </div>

        <header className="auth-card__header">
          <p className="eyebrow eyebrow--left">Create account</p>
          <h1 className="auth-card__title">Your private account</h1>
          <p className="auth-card__lead">
            You&rsquo;ll use this email and password to follow your registration
            status and any introductions.
          </p>
        </header>
        {error && (
          <div className="alert alert--subtle mb-6" id="signup-error" role="alert">
            <p className="field-error m-0">{error}</p>
          </div>
        )}
        <form onSubmit={handleSubmit} className="form-grid">
          <div>
            <label className="label" htmlFor="signup-email">
              Email
            </label>
            <input
              id="signup-email"
              className="input"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearError();
              }}
              placeholder="you@example.com"
              autoComplete="email"
              required
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "signup-error" : undefined}
            />
          </div>
          <PasswordInput
            value={password}
            onChange={(value) => {
              setPassword(value);
              clearError();
            }}
            autoComplete="new-password"
            placeholder="Choose a password"
            hint="Use at least 8 characters."
            minLength={8}
            invalid={Boolean(error)}
            describedBy={error ? "signup-error" : undefined}
          />
          <p className="m-0 font-sans text-caption leading-relaxed text-text/70">
            We&rsquo;ll send a verification link to this address before you can
            register a family.
          </p>
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="spinner" aria-hidden="true" />
                Creating…
              </span>
            ) : (
              "Create account"
            )}
          </button>
        </form>
        <div className="form-row mt-8">
          <p className="text-body text-text/70">
            Already have an account?{" "}
            <Link to="/login" className="text-link">
              Log in
            </Link>
          </p>
          <Link to="/status-check" className="btn-subtle">
            Registration status
          </Link>
        </div>
      </div>
    </AuthSplit>
  );
}
