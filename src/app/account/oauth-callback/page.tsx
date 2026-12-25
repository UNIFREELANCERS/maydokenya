"use client";

import { useEffect, useState } from "react";

export default function OAuthCallbackPage() {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(true);

  function completeAccountSetup() {
    void fetch("/api/account/ensure", { method: "POST" })
      .then((response) => {
        if (!response.ok) {
          throw new Error("We couldn't finish setting up your account. Please try again.");
        }
        window.location.replace("/account/dashboard");
      })
      .catch((setupError: unknown) => {
        setError(
          setupError instanceof Error
            ? setupError.message
            : "We couldn't finish setting up your account. Please try again.",
        );
        setBusy(false);
      });
  }

  useEffect(() => {
    completeAccountSetup();
  }, []);

  return (
    <main className="auth-shell">
      <div className="account-panel auth-card">
        <div className="account-panel-heading">
          <h2>{busy ? "Finishing your account setup..." : "Account setup needs attention"}</h2>
        </div>
        {error && <p className="form-feedback error" role="alert">{error}</p>}
        {error && (
          <button
            className="button button-primary account-submit"
            type="button"
            onClick={() => {
              setBusy(true);
              setError(null);
              void completeAccountSetup();
            }}
          >
            Try again
          </button>
        )}
      </div>
    </main>
  );
}
