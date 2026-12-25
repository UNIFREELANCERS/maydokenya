"use client";

import { authClient } from "@/server/auth/client";
import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      className="customer-logout"
      onClick={async () => {
        await authClient.signOut();
        router.push("/account");
        router.refresh();
      }}
    >
      Logout
    </button>
  );
}
