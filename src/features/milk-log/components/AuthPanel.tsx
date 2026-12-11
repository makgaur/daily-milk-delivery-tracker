import { useState, type FormEvent } from "react";
import { ArrowRight, Milk, ShieldCheck } from "lucide-react";
import { Button } from "@/components/motion/button/base";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/motion/card";
import { Input } from "@/components/motion/input";
import type { ThemePreference } from "../../../hooks/useThemePreference";
import { ThemeToggleButton } from "./ThemeToggleButton";

type AuthPanelProps = {
  message: string;
  theme: ThemePreference;
  onThemeToggle: () => void;
  onSignIn: (email: string, password: string) => Promise<void>;
  onSignUp: (email: string, password: string) => Promise<void>;
};

const authInputClasses = {
  label: "px-0 text-xs font-medium text-muted-foreground",
  field: "h-12 rounded-xl border-border bg-background",
  input: "text-sm",
};

export function AuthPanel({
  message,
  theme,
  onThemeToggle,
  onSignIn,
  onSignUp,
}: AuthPanelProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void onSignIn(email.trim(), password);
  }

  return (
    <section className="auth-layout">
      <div className="auth-aside">
        <div className="auth-brand">
          <span className="brand-mark">
            <Milk aria-hidden="true" size={22} />
          </span>
          <span>MilkLog</span>
          <ThemeToggleButton theme={theme} onToggle={onThemeToggle} />
        </div>
        <span className="eyebrow">YOUR HOME, IN ONE PLACE</span>
        <h1>Every delivery, accounted for.</h1>
        <p>
          Keep a clear record of daily milk deliveries and know where your
          household bill stands.
        </p>
        <div className="auth-aside-note">
          <ShieldCheck aria-hidden="true" size={17} />
          Your household records stay in sync across devices.
        </div>
      </div>
      <Card className="auth-card">
        <CardHeader>
          <span className="eyebrow">WELCOME BACK</span>
          <CardTitle as="h2">Sign in to MilkLog</CardTitle>
          <CardDescription>
            Use your household account to continue.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="auth-form" onSubmit={submit}>
            <Input
              label="Email address"
              type="email"
              autoComplete="username"
              required
              placeholder="you@example.com"
              value={email}
              classNames={authInputClasses}
              onChange={setEmail}
            />
            <Input
              label="Password"
              type="password"
              autoComplete="current-password"
              minLength={6}
              required
              placeholder="At least 6 characters"
              value={password}
              classNames={authInputClasses}
              onChange={setPassword}
            />
            <div className="auth-actions">
              <Button className="button-primary" type="submit">
                Sign in <ArrowRight aria-hidden="true" size={16} />
              </Button>
              <Button
                className="button button-quiet"
                variant="ghost"
                type="button"
                onClick={() => void onSignUp(email.trim(), password)}
              >
                Create an account
              </Button>
            </div>
          </form>
          <p className="form-message" role="status" aria-live="polite">
            {message}
          </p>
        </CardContent>
      </Card>
    </section>
  );
}
