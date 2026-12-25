import { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";

export const metadata: Metadata = { title: "Delivery information | MAYDO" };

export default function DeliveryPage() {
  return (
    <>
      <SiteHeader />
      <main className="information-page">
        <div className="container">
          <p className="eyebrow">Delivery</p>
          <h1>Countrywide delivery across Kenya</h1>
          <p>MAYDO serves Nairobi and customers throughout Kenya. Delivery fees, available zones and estimated windows are confirmed based on the order and destination.</p>
          <h2>Before payment</h2>
          <p>Delivery instructions and the final amount are confirmed with the customer before payment is activated. No guaranteed delivery time is published until the configured shipping method supports it.</p>
          <h2>How to pay</h2>
          <p>Confirmed M-Pesa Paybill: Paybill <strong>516600</strong>, Account number <strong>958556</strong>. The final order amount is confirmed before payment.</p>
          <h2>Track an order</h2>
          <p>Use the tracking number or order number from your confirmation to check the latest order and delivery status.</p>
          <Link className="button button-primary" href="/track-order">Track order</Link>
        </div>
      </main>
    </>
  );
}
