import { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";

export const metadata: Metadata = { title: "Frequently asked questions | MAYDO" };

export default function FAQPage() {
  return (
    <>
      <SiteHeader />
      <main className="information-page">
        <div className="container">
          <p className="eyebrow">FAQs</p>
          <h1>Frequently asked questions</h1>
          <h2>How do I order?</h2>
          <p>Create an account, add available products to your cart and complete checkout. If stock is unverified, the MAYDO team must confirm it before payment.</p>
          <h2>Where is MAYDO located?</h2>
          <p>Adlife Plaza, Mezzanine Floor, Kilimani, Nairobi, Kenya.</p>
          <h2>Do you deliver countrywide?</h2>
          <p>Yes. Delivery fees and estimated timing depend on the destination and delivery method.</p>
        </div>
      </main>
    </>
  );
}
