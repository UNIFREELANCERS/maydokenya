"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/server/auth/client";

type FormMode = "sign-in" | "sign-up";

export function AccountForm({ googleAuthEnabled }: { googleAuthEnabled: boolean }) {
  const [mode, setMode] = useState<FormMode>("sign-in");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: "error" | "success";
    message: string;
  } | null>(null);
  const router = useRouter();

  async function continueWithGoogle() {
    if (mode === "sign-up" && !termsAccepted) {
      setFeedback({ kind: "error", message: "Accept the terms and privacy policy to continue." });
      return;
    }

    setBusy(true);
    setFeedback(null);
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/account/oauth-callback",
      });
      if (result.error) {
        setFeedback({ kind: "error", message: result.error.message ?? "Google sign-up is unavailable." });
      }
    } catch (error) {
      setFeedback({
        kind: "error",
        message: error instanceof Error ? error.message : "Google sign-up is temporarily unavailable.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function requestPasswordReset() {
    const emailInput = document.querySelector<HTMLInputElement>('input[name="email"]');
    const email = emailInput?.value.trim();
    if (!email) {
      setFeedback({ kind: "error", message: "Enter your email address first." });
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/auth/request-password-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, redirectTo: "/account/reset-password" }),
      });
      setFeedback({
        kind: response.ok ? "success" : "error",
        message: response.ok
          ? "If an account exists for that email, password reset instructions will be sent."
          : "Password reset is temporarily unavailable.",
      });
    } catch {
      setFeedback({ kind: "error", message: "Password reset is temporarily unavailable." });
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mode === "sign-up") {
      if (password !== confirmPassword) {
        setFeedback({ kind: "error", message: "Passwords do not match." });
        return;
      }
      if (password.length < 8) {
        setFeedback({ kind: "error", message: "Password must contain at least 8 characters." });
        return;
      }
      if (!termsAccepted) {
        setFeedback({ kind: "error", message: "Accept the terms and privacy policy to continue." });
        return;
      }
    }
    setBusy(true);
    setFeedback(null);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const submittedPassword = String(formData.get("password") ?? "");

    try {
      if (mode === "sign-up") {
        const name = String(formData.get("name") ?? "").trim();
        const result = await authClient.signUp.email({ name, email, password: submittedPassword });

        if (result.error) {
          setFeedback({ kind: "error", message: result.error.message ?? "We could not create your account." });
          return;
        }

        await fetch("/api/account/ensure", { method: "POST" });
        setFeedback({ kind: "success", message: "Your account is ready. You are signed in." });
        router.push("/account/dashboard");
        router.refresh();
      } else {
        const result = await authClient.signIn.email({ email, password: submittedPassword });

        if (result.error) {
          setFeedback({ kind: "error", message: result.error.message ?? "We could not sign you in." });
          return;
        }

        await fetch("/api/account/ensure", { method: "POST" });
        router.push("/account/dashboard");
        router.refresh();
      }
    } catch (error) {
      setFeedback({
        kind: "error",
        message: error instanceof Error
          ? error.message
          : "Account access is temporarily unavailable. Please try again.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="account-panel auth-card">
      <div className="account-panel-heading">
        <p className="eyebrow">{mode === "sign-in" ? "Welcome back" : "Join MAYDO"}</p>
        <h2>{mode === "sign-in" ? "Welcome Back" : "Create your account"}</h2>
        <p>{mode === "sign-in"
          ? "Sign in to your MAYDO account and continue exploring technology that moves with you."
          : "Set up your MAYDO account and enjoy a faster, more personal shopping experience."}</p>
      </div>
      <form className="account-form" onSubmit={submit}>
        {mode === "sign-up" && (
          <label className="auth-field">
            <span>Full name</span>
            <input autoComplete="name" name="name" required minLength={2} maxLength={100} placeholder="Your full name" />
          </label>
        )}
        <label className="auth-field">
          <span>Email address</span>
          <input autoComplete="email" name="email" type="email" required maxLength={254} placeholder="you@example.com" />
        </label>
        <label className="auth-field">
          <span>Password</span>
          <div className="auth-password-wrap">
            <input
              autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
              name="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              maxLength={128}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={mode === "sign-in" ? "Enter your password" : "At least 8 characters"}
            />
            <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </label>
        {mode === "sign-up" && (
          <>
            <label className="auth-field">
              <span>Confirm password</span>
              <div className="auth-password-wrap">
                <input
                  autoComplete="new-password"
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  maxLength={128}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Repeat your password"
                />
              </div>
            </label>
            <div className="password-strength" aria-label="Password strength">
              <div className="password-strength-track">
                {[0, 1, 2, 3].map((index) => (
                  <span key={index} className={password.length >= [8, 10, 12, 16][index] ? "active" : ""} />
                ))}
              </div>
              <small>{password.length === 0 ? "Use 8 or more characters" : password.length < 8 ? "Too short" : password.length < 12 ? "Good" : "Strong"}</small>
            </div>
            <label className="auth-checkbox">
              <input type="checkbox" checked={termsAccepted} onChange={(event) => setTermsAccepted(event.target.checked)} />
              <span>I agree to the <a href="/terms">Terms</a> and <a href="/privacy">Privacy Policy</a>.</span>
            </label>
          </>
        )}
        {mode === "sign-in" && (
          <div className="auth-options">
            <label className="auth-checkbox">
              <input type="checkbox" name="remember" />
              <span>Remember me</span>
            </label>
            <button type="button" className="account-forgot-button" onClick={requestPasswordReset} disabled={busy}>Forgot password?</button>
          </div>
        )}
        {feedback && (
          <p className={`form-feedback ${feedback.kind}`} role={feedback.kind === "error" ? "alert" : "status"}>
            {feedback.message}
          </p>
        )}
        <button className="button button-primary account-submit" type="submit" disabled={busy}>
          {busy ? "Please wait..." : mode === "sign-in" ? "Sign in" : "Create account"}
        </button>
        <div className="auth-divider"><span>or</span></div>
        <button
          className="auth-google-button"
          type="button"
          onClick={continueWithGoogle}
          disabled={busy || !googleAuthEnabled}
        >
          <svg aria-hidden="true" viewBox="0 0 48 48">
            <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11c-.5 2.5-2 4.6-4.2 6l6.8 5.3c4-3.7 6-9 6-15Z" />
            <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.8-5.3c-1.8 1.2-4.1 2-6.7 2-5.2 0-9.6-3.5-11.2-8.2l-7 5.4C9.1 39.7 16 44 24 44Z" />
            <path fill="#FBBC05" d="M12.8 27.7a12 12 0 0 1 0-7.5l-7-5.4a20 20 0 0 0 0 18.3l7-5.4Z" />
            <path fill="#EA4335" d="M24 12.1c3 0 5.7 1 7.8 3l5.8-5.8A19.5 19.5 0 0 0 24 4a20 20 0 0 0-18.2 10.8l7 5.4c1.6-4.7 6-8.1 11.2-8.1Z" />
          </svg>
          {busy ? "Connecting..." : mode === "sign-up" ? "Create account with Google" : "Continue with Google"}
        </button>
        {!googleAuthEnabled && (
          <p className="auth-google-note">Google sign-in is not configured yet.</p>
        )}
      </form>
      <p className="account-mode-toggle">
        {mode === "sign-in" ? "New to MAYDO?" : "Already have an account?"}{" "}
        <button
          type="button"
          onClick={() => {
            setMode(mode === "sign-in" ? "sign-up" : "sign-in");
            setFeedback(null);
            setPassword("");
            setConfirmPassword("");
            setTermsAccepted(false);
          }}
        >
          {mode === "sign-in" ? "Create an account" : "Sign in"}
        </button>
      </p>
    </div>
  );
}
