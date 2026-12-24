import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { WishlistContent } from "@/components/storefront/WishlistContent";

export const metadata: Metadata = {
  title: "Your Wishlist | MAYDO",
  description: "View products saved to your MAYDO wishlist.",
};

export default function WishlistPage() {
  return (
    <>
      <SiteHeader />
      <main className="storefront-page">
        <div className="container">
          <div className="storefront-page-heading">
            <p className="eyebrow">Saved for later</p>
            <h1>Your wishlist</h1>
          </div>
          <WishlistContent />
        </div>
      </main>
    </>
  );
}
