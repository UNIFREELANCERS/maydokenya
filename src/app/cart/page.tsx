import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { CartContent } from "@/components/storefront/CartContent";

export const metadata: Metadata = {
  title: "Your Cart | MAYDO",
  description: "Review products saved in your MAYDO shopping cart.",
};

export default function CartPage() {
  return (
    <>
      <SiteHeader />
      <main className="storefront-page">
        <div className="container">
          <div className="storefront-page-heading">
            <p className="eyebrow">Your selection</p>
            <h1>Shopping cart</h1>
          </div>
          <CartContent />
        </div>
      </main>
    </>
  );
}
