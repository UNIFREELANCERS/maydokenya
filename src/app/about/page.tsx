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
            Walk-in hours are listed as 8:30 AM to 7:00 PM daily. MAYDO serves
            customers across Kenya and helps shoppers choose technology based on
            their needs and budget.
          </p>
          <Link className="button button-primary" href="/shop">Explore the collection</Link>
        </div>
      </main>
    </>
  );
}