import { useState } from "react";
import { Navigate, useNavigate, useSearchParams, Link } from "react-router-dom";
import { safeNext, verifyEmailHref } from "../lib/startRegistration";
import { useAuth } from "../context/useAuth";
import { AuthShell } from "./AuthShell";

export function SignupPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextPath = safeNext(searchParams.get("next"));
  const loginHref = nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login";
  const { isAuthenticated, signup } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to="/" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const verified = await signup(email, password);
      const next = safeNext(searchParams.get("next"));
      navigate(verified ? next ?? "/" : verifyEmailHref(next), { replace: true });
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

  return (
    <AuthShell>
      <p className="eyebrow">Create an account</p>
      <h1 className="auth-title">Sign up</h1>
      <p className="auth-help">
        An account lets a family open a registration and follow its review. You
        will verify your email next.
      </p>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="auth-form">
        <div className="field">
          <label htmlFor="signup-email" className="label">
            Email
          </label>
          <input
            id="signup-email"
            type="email"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </div>
        <div className="field">
          <label htmlFor="signup-password" className="label">
            Password
          </label>
          <input
            id="signup-password"
            type="password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            required
            minLength={8}
          />
          <p className="field-hint">Use at least 8 characters.</p>
        </div>
        <button type="submit" className="btn-primary auth-submit" disabled={loading}>
          {loading ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to={loginHref}>Log in</Link>
      </p>
    </AuthShell>
  );
}
