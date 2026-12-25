"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { SiteHeader } from "@/components/layout/SiteHeader";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    const confirmation = String(form.get("confirmation") ?? "");
    if (password !== confirmation) {
      setMessage("Passwords do not match.");
      return;
    }

    const response = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    setMessage(response.ok ? "Your password was updated." : "The reset link is invalid or has expired.");
  }

  return (
    <>
      <SiteHeader />
      <main className="storefront-page">
        <div className="container">
          <section className="account-panel">
            <h1>Reset password</h1>
            {!token ? (
              <p>The reset link is missing or invalid.</p>
            ) : (
              <form className="account-form" onSubmit={submit}>
                <label>New password<input name="password" type="password" minLength={8} required /></label>
                <label>Confirm password<input name="confirmation" type="password" minLength={8} required /></label>
                {message ? <p role="status">{message}</p> : null}
                <button className="button button-primary" type="submit">Update password</button>
              </form>
            )}
          </section>
        </div>
      </main>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<main className="storefront-page"><div className="container">Loading password reset…</div></main>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
