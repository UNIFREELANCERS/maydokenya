import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { AccountForm } from "@/components/account/AccountForm";

export const metadata: Metadata = {
  title: "My Account | MAYDO",
  description: "Sign in or create a MAYDO account.",
};

export default function AccountPage() {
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
