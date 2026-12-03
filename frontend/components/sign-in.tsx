"use client";

import { FormEvent, useState } from "react";
import { ArrowRight, Eye, EyeOff, LockKeyhole, UserPlus } from "lucide-react";
import { signIn, signUp, type AuthUser } from "../lib/api";

type SignInProps = {
  onSignIn: (user: AuthUser) => void;
  // Shown above the sign-in form, e.g. why the user was signed out.
  notice?: string | null;
};

type AuthView = "sign-in" | "sign-up";

type PasswordFieldProps = {
  id: string;
  name: string;
  label: string;
  autoComplete: string;
  value: string;
  onChange: (value: string) => void;
};

const USERNAME_PATTERN = /^[a-zA-Z0-9_-]{3,32}$/;
const MIN_PASSWORD_LENGTH = 8;

function PasswordField({ id, name, label, autoComplete, value, onChange }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <>
      <label htmlFor={id}>{label}</label>
      <div className="auth-password-field">
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          maxLength={128}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <button
          type="button"
          className="auth-password-toggle"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </>
  );
}

export function SignIn({ onSignIn, notice = null }: SignInProps) {
  const [view, setView] = useState<AuthView>("sign-in");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [infoMessage, setInfoMessage] = useState<string | null>(notice);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function switchView(next: AuthView) {
    setView(next);
    setError("");
    setInfoMessage(null);
  }

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      onSignIn(await signIn(username, password));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSignUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Checked here so the message names the field; the backend enforces the same rules.
    if (!USERNAME_PATTERN.test(username)) {
      setError("Username must be 3-32 characters: letters, numbers, hyphens or underscores.");
      return;
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setError("");
    setIsSubmitting(true);
    try {
      onSignIn(await signUp(username, password));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign up.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (view === "sign-up") {
    return (
      <main className="auth-shell">
        <section className="auth-panel" aria-labelledby="sign-up-heading">
          <div className="auth-icon" aria-hidden="true"><UserPlus size={20} /></div>
          <span className="kicker">Create your workspace</span>
          <h1 id="sign-up-heading">Sign up for Kanban board</h1>
          <p className="auth-copy">Create an account to get your own private board.</p>
          <form className="auth-form" onSubmit={handleSignUp} noValidate>
            <label htmlFor="signup-username">Username</label>
            <input id="signup-username" name="username" type="text" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={32} autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} />
            <PasswordField id="signup-password" name="password" label="Password" autoComplete="new-password" value={password} onChange={setPassword} />
            <PasswordField id="signup-confirm-password" name="confirmPassword" label="Confirm password" autoComplete="new-password" value={confirmPassword} onChange={setConfirmPassword} />
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button type="submit" className="button button-primary" disabled={isSubmitting}>Create account <ArrowRight size={17} /></button>
          </form>
          <p className="auth-links"><button type="button" className="button-link" onClick={() => switchView("sign-in")}>Already have an account? Sign in</button></p>
        </section>
      </main>
    );
  }

  return (
    <main className="auth-shell">
      <section className="auth-panel" aria-labelledby="sign-in-heading">
        <div className="auth-icon" aria-hidden="true"><LockKeyhole size={20} /></div>
        <span className="kicker">Private workspace</span>
        <h1 id="sign-in-heading">Sign in to Kanban board</h1>
        <p className="auth-copy">Sign in to open your board.</p>
        <form className="auth-form" onSubmit={handleSignIn} noValidate>
          <label htmlFor="username">Username</label>
          <input id="username" name="username" type="text" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={32} autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} />
          <PasswordField id="password" name="password" label="Password" autoComplete="current-password" value={password} onChange={setPassword} />
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button type="submit" className="button button-primary" disabled={isSubmitting}>Open board <ArrowRight size={17} /></button>
        </form>
        {infoMessage && <p className="auth-copy" role="status">{infoMessage}</p>}
        <p className="auth-links">
          <button type="button" className="button-link" onClick={() => switchView("sign-up")}>Don&apos;t have an account? Sign up</button>
        </p>
      </section>
    </main>
  );
}
