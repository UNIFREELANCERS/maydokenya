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
            MAYDO brings together electronics and accessories for work, home and
            everyday life. We are building a simpler way to discover technology
            that fits the way you live.
          </p>
          <Link className="button button-primary" href="/shop">Explore the collection</Link>
        </div>
      </main>
    </>
  );
}