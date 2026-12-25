import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { AccountForm } from "@/components/account/AccountForm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "@/server/auth";

export const metadata: Metadata = {
  title: "My Account | MAYDO",
  description: "Sign in or create a MAYDO account.",
};

export const instant = false;

export default async function AccountPage() {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (session) {
    redirect("/account/dashboard");
  }
  return (
    <>
      <SiteHeader />
      <main className="storefront-page">
        <div className="container">
          <div className="storefront-page-heading">
            <p className="eyebrow">MAYDO account</p>
            <h1>Your account</h1>
          </div>
          <AccountForm />
        </div>
      </main>
    </>
  );
}
