"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function OwnerSetupForm() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/admin/bootstrap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      let result: { error?: string; success?: boolean };

      try {
        result = (await response.json()) as {
          error?: string;
          success?: boolean;
        };
      } catch {
        setMessage("The server returned an invalid response. Please try again.");
        return;
      }

      if (!response.ok) {
        setMessage(result.error ?? "Owner setup could not be completed.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setMessage("Unable to reach the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="admin-setup-form" onSubmit={handleSubmit}>
      <label htmlFor="owner-setup-token">One-time setup token</label>
      <input
        id="owner-setup-token"
        name="token"
        type="password"
        autoComplete="off"
        minLength={32}
        maxLength={512}
        required
        value={token}
        onChange={(event) => setToken(event.target.value)}
      />
      {message ? (
        <p className="admin-setup-message" role="alert">
          {message}
        </p>
      ) : null}
      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Setting up…" : "Claim owner access"}
      </button>
    </form>
  );
}
