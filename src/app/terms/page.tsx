import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms | MAYDO",
  description: "Current terms of service information for MAYDO.",
};

export default function TermsPage() {
  return (
    <main className="information-page">
      <div className="container">
        <p>MAYDO</p>
        <h1>Terms</h1>
        <p>Prices and availability are confirmed from the MAYDO database and the customer is informed before an order is accepted.</p>
        <p>Payment, delivery, returns and warranty terms are confirmed for the applicable order. No unverified warranty or delivery promise is published as guaranteed.</p>
        <p>Cash on delivery remains unpaid until collection is confirmed by authorised MAYDO staff.</p>
      </div>
    </main>
  );
}
