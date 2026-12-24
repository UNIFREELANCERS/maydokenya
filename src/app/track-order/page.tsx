import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { OrderTrackingForm } from "@/components/orders/OrderTrackingForm";

export const metadata: Metadata = {
  title: "Track Your Order | MAYDO",
  description: "Check the latest status of a MAYDO order.",
};

export default function TrackOrderPage() {
  return (
    <>
      <SiteHeader />
      <main className="storefront-page">
        <div className="container">
          <div className="storefront-page-heading">
            <p className="eyebrow">Delivery updates</p>
            <h1>Track your order</h1>
            <p>Sign in to your MAYDO account, then enter your order number to view its latest status.</p>
          </div>
          <p className="tracking-sign-in">Need to sign in? <Link href="/account">Go to your account</Link>.</p>
          <OrderTrackingForm />
        </div>
      </main>
    </>
  );
}
