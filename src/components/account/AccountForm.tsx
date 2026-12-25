"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/server/auth/client";

type FormMode = "sign-in" | "sign-up";

export function AccountForm() {
  const [mode, setMode] = useState<FormMode>("sign-in");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: "error" | "success";
    message: string;
  } | null>(null);
  const router = useRouter();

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
    setBusy(true);
    setFeedback(null);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    try {
      if (mode === "sign-up") {
        const name = String(formData.get("name") ?? "").trim();
        const result = await authClient.signUp.email({ name, email, password });

        if (result.error) {
          setFeedback({ kind: "error", message: result.error.message ?? "We could not create your account." });
          return;
        }

        await fetch("/api/account/ensure", { method: "POST" });
        setFeedback({ kind: "success", message: "Your account is ready. You are signed in." });
        router.push("/");
        router.refresh();
      } else {
        const result = await authClient.signIn.email({ email, password });

        if (result.error) {
          setFeedback({ kind: "error", message: result.error.message ?? "We could not sign you in." });
          return;
        }

        await fetch("/api/account/ensure", { method: "POST" });
        router.push("/");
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
    <div className="account-panel">
      <div className="account-panel-heading">
        <p className="eyebrow">{mode === "sign-in" ? "Welcome back" : "Join MAYDO"}</p>
        <h2>{mode === "sign-in" ? "Sign in to your account" : "Create your account"}</h2>
        <p>Manage your details and keep your shopping in one place.</p>
      </div>
      <form className="account-form" onSubmit={submit}>
        {mode === "sign-up" && (
          <label>
            <span>Full name</span>
            <input autoComplete="name" name="name" required maxLength={100} />
          </label>
        )}
        <label>
          <span>Email address</span>
          <input autoComplete="email" name="email" type="email" required maxLength={254} />
        </label>
        <label>
          <span>Password</span>
          <input
            autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
            name="password"
            type="password"
            required
            minLength={8}
            maxLength={128}
          />
        </label>
        {feedback && (
          <p className={`form-feedback ${feedback.kind}`} role={feedback.kind === "error" ? "alert" : "status"}>
            {feedback.message}
          </p>
        )}
        <button className="button button-primary account-submit" type="submit" disabled={busy}>
          {busy ? "Please wait..." : mode === "sign-in" ? "Sign in" : "Create account"}
        </button>
        {mode === "sign-in" ? (
          <button type="button" className="account-forgot-button" onClick={requestPasswordReset} disabled={busy}>
            Forgot password?
          </button>
        ) : null}
      </form>
      <p className="account-mode-toggle">
        {mode === "sign-in" ? "New to MAYDO?" : "Already have an account?"}{" "}
        <button
          type="button"
          onClick={() => {
            setMode(mode === "sign-in" ? "sign-up" : "sign-in");
            setFeedback(null);
          }}
        >
          {mode === "sign-in" ? "Create an account" : "Sign in"}
        </button>
      </p>
    </div>
  );
}
