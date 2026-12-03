import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { AuthSplit } from "./AuthSplit";
import { PasswordInput } from "./PasswordInput";

export function LoginPage() {
  const navigate = useNavigate();
  const { isAuthenticated, login } = useAuth();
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const verified = await login(email, password);
      navigate(verified ? "/" : "/verify-email", { replace: true });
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
    <AuthSplit>
      <div className="auth-card">
        <header className="auth-card__header">
          <p className="eyebrow eyebrow--left">Welcome back</p>
          <h1 className="auth-card__title">Log in to your account</h1>
          <p className="auth-card__lead">
            Enter the credentials you signed up with to access your registration
            status and matches.
          </p>
        </header>
        {error && (
          <div className="alert alert--subtle mb-6" id="login-error" role="alert">
            <p className="field-error m-0">{error}</p>
          </div>
        )}
        <form onSubmit={handleSubmit} className="form-grid">
          <div>
            <label className="label" htmlFor="login-email">
              Email
            </label>
            <input
              id="login-email"
              className="input"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearError();
              }}
              placeholder="you@example.com"
              autoComplete="username"
              required
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "login-error" : undefined}
            />
          </div>
          <PasswordInput
            value={password}
            onChange={(value) => {
              setPassword(value);
              clearError();
            }}
            autoComplete="current-password"
            placeholder="Your password"
            invalid={Boolean(error)}
            describedBy={error ? "login-error" : undefined}
          />
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="spinner" aria-hidden="true" />
                Signing in…
              </span>
            ) : (
              "Sign in"
            )}
          </button>
        </form>
        <div className="form-row mt-8">
          <p className="text-body text-text/70">
            Don&rsquo;t have an account?{" "}
            <Link to="/signup" className="text-link">
              Sign up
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
