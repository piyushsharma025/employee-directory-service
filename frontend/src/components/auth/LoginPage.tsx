import { useState } from "react";
import { loginUser } from "../../api/authApi";
import type { ApiError } from "../../api/client";

interface LoginPageProps {
  onLoginSuccess: () => void;
  sessionNotice?: string;
}

export function LoginPage({ onLoginSuccess, sessionNotice }: LoginPageProps) {
  const [usernameOrEmail, setUsernameOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usernameOrEmail.trim() || !password) {
      setError("Please enter both your username/email and password.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      await loginUser({ usernameOrEmail, password });
      onLoginSuccess();
    } catch (err) {
      const apiErr = err as ApiError;
      setError(apiErr.message || "Invalid credentials or login failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-shell">
      <div className="login-card">
        <div className="login-card__header">
          <h1 className="login-card__title">Employee Directory</h1>
          <p className="login-card__subtitle">
            Sign in with your account to access directory records
          </p>
        </div>

        {sessionNotice && (
          <div className="form-alert" role="status">
            {sessionNotice}
          </div>
        )}

        {error && (
          <div className="form-alert" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form" noValidate>
          <div className="form-field">
            <label htmlFor="loginIdentifier">Username or Email</label>
            <input
              id="loginIdentifier"
              type="text"
              className="input"
              autoComplete="username"
              value={usernameOrEmail}
              onChange={(e) => {
                setUsernameOrEmail(e.target.value);
                if (error) setError("");
              }}
              placeholder="admin@company.com"
              disabled={submitting}
            />
          </div>

          <div className="form-field">
            <label htmlFor="loginPassword">Password</label>
            <input
              id="loginPassword"
              type="password"
              className="input"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError("");
              }}
              placeholder="••••••••"
              disabled={submitting}
            />
          </div>

          <button
            type="submit"
            className="btn btn--primary login-form__submit"
            disabled={submitting}
          >
            {submitting ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
