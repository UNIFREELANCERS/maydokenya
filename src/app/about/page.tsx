import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";

export const metadata: Metadata = {
  title: "About MAYDO",
  description: "Learn about MAYDO and our focus on useful everyday technology.",
};

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main className="storefront-page">
        <div className="container about-page-content">
          <p className="eyebrow">About MAYDO</p>
          <h1>Technology that moves with you.</h1>
          <p>
            Maydo Kenya offers smartphones, mobile accessories, audio gear,
            creator equipment and device repair enquiries. Its store is on the
            Mezzanine Floor of Adlife Plaza in Kilimani, Nairobi.
          </p>
          <p>
            Opening hours are Monday to Saturday, 9:30 AM to 9:00 PM, and
            Sunday, 9:30 AM to 8:00 PM. MAYDO serves customers across Kenya
            and helps shoppers choose technology based on their needs and budget.
          </p>
          <Link className="button button-primary" href="/shop">Explore the collection</Link>
        </div>
      </main>
    </>
  );
}