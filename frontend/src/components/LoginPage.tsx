import { useState } from "react";
import { Navigate, useNavigate, useSearchParams, Link } from "react-router-dom";
import { safeNext, verifyEmailHref } from "../lib/startRegistration";
import { useAuth } from "../context/useAuth";
import { AuthShell } from "./AuthShell";

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextPath = safeNext(searchParams.get("next"));
  const signupHref = nextPath ? `/signup?next=${encodeURIComponent(nextPath)}` : "/signup";
  const { isAuthenticated, login } = useAuth();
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
      const verified = await login(email, password);
      const next = safeNext(searchParams.get("next"));
      navigate(verified ? next ?? "/" : verifyEmailHref(next), { replace: true });
    } catch (err: any) {
      const body = err?.body as Record<string, string[]> | undefined;
      if (body?.email?.length) {
        setError(body.email[0]);
      } else if (body?.password?.length) {
        setError(body.password[0]);
      } else {
        setError("Invalid email or password. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <p className="eyebrow">Welcome back</p>
      <h1 className="auth-title">Log in</h1>
      <p className="auth-help">
        Use the email and password you registered with to see your registration
        or a proposed match.
      </p>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="auth-form">
        <div className="field">
          <label htmlFor="login-email" className="label">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="username"
            required
          />
        </div>
        <div className="field">
          <label htmlFor="login-password" className="label">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
            autoComplete="current-password"
            required
          />
        </div>
        <button type="submit" className="btn-primary auth-submit" disabled={loading}>
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="auth-switch">
        No account yet? <Link to={signupHref}>Create one</Link>
      </p>
      <p className="auth-switch">
        <Link to="/status-check">Check a registration without logging in</Link>
      </p>
    </AuthShell>
  );
}
