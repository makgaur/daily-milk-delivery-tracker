import { useState, type FormEvent } from "react";

type AuthPanelProps = {
  message: string;
  onSignIn: (email: string, password: string) => Promise<void>;
  onSignUp: (email: string, password: string) => Promise<void>;
};

export function AuthPanel({ message, onSignIn, onSignUp }: AuthPanelProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void onSignIn(email.trim(), password);
  }

  return (
    <section className="auth-layout">
      <div className="auth-aside">
        <span className="eyebrow">YOUR HOME, IN ONE PLACE</span>
        <h1>Every delivery, accounted for.</h1>
        <p>
          Keep a clear record of daily milk deliveries and know where your
          monthly bill stands.
        </p>
        <div className="auth-aside-note">
          <span aria-hidden="true">✦</span> Share one household account across
          your devices.
        </div>
      </div>
      <div className="panel auth-card">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">WELCOME TO MILKLOG</span>
            <h2>Sign in to your household</h2>
          </div>
          <span className="auth-lock" aria-hidden="true">
            ↗
          </span>
        </div>
        <p className="muted-copy">
          Use the same email and password on every device to share records.
        </p>
        <form className="auth-form" onSubmit={submit}>
          <label className="field">
            <span>Email address</span>
            <input
              type="email"
              autoComplete="username"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label className="field">
            <span>Password</span>
            <input
              type="password"
              autoComplete="current-password"
              minLength={6}
              required
              placeholder="At least 6 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          <div className="form-actions">
            <button className="button button-primary" type="submit">
              Sign in <span aria-hidden="true">→</span>
            </button>
            <button
              className="button button-quiet"
              type="button"
              onClick={() => void onSignUp(email.trim(), password)}
            >
              Create an account
            </button>
          </div>
        </form>
        <p className="form-message" role="status">
          {message}
        </p>
      </div>
    </section>
  );
}
