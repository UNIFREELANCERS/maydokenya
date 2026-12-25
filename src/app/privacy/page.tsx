import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | MAYDO",
  description: "Current privacy information for MAYDO customers.",
};

export default function PrivacyPage() {
  return (
    <main className="information-page">
      <div className="container">
        <p>MAYDO</p>
        <h1>Privacy Policy</h1>
        <p>MAYDO Kenya collects only the account, order, delivery and communication information needed to operate the store and fulfil customer requests.</p>
        <p>Payment card details are handled by Paystack and are not stored on MAYDO servers. Passwords are hashed by the authentication system.</p>
        <p>Customers may request correction or deletion of saved account data through the support page, subject to legal and transaction-record retention requirements.</p>
      </div>
    </main>
  );
}
