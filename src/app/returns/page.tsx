import { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";

export const metadata: Metadata = { title: "Returns and refunds | MAYDO" };

export default function ReturnsPage() {
  return (
    <>
      <SiteHeader />
      <main className="information-page">
        <div className="container">
          <p className="eyebrow">Customer care</p>
          <h1>Returns and refunds</h1>
          <p>Return eligibility, time limits and refund methods must be verified by MAYDO for each order. Submit an order-related support request so the team can review the item and its condition.</p>
          <Link className="button button-primary" href="/contact">Request review</Link>
        </div>
      </main>
    </>
  );
}
