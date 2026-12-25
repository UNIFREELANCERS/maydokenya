import { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";

export const metadata: Metadata = { title: "Warranty information | MAYDO" };

export default function WarrantyPage() {
  return (
    <>
      <SiteHeader />
      <main className="information-page">
        <div className="container">
          <p className="eyebrow">Warranty</p>
          <h1>Warranty and product support</h1>
          <p>Warranty terms vary by product and supplier. MAYDO does not publish an unverified warranty period. Submit the product name and purchase details for confirmation before repair or replacement.</p>
          <Link className="button button-primary" href="/contact">Ask about warranty</Link>
        </div>
      </main>
    </>
  );
}
