import type { Metadata } from "next";
import Image from "next/image";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ShopCatalog } from "@/components/shop/ShopCatalog";

export const metadata: Metadata = {
  title: "Shop | MAYDO",
  description: "Browse MAYDO electronics and everyday technology accessories.",
};

export default function ShopPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="shop-heading shop-heading-hero">
          <div className="shop-heading-backdrop" aria-hidden="true" />
          <div className="container shop-heading-inner">
            <div>
              <p>MAYDO Collection</p>
              <h1>Shop Technology</h1>
              <span>Discover the latest in devices, sound, mobile and everyday accessories.</span>
            </div>
            <Image src="/gadgets/allgadgets.svg" alt="" fill sizes="(max-width: 820px) 260px, 520px" />
          </div>
        </section>
        <section className="shop-section">
          <div className="container">
            <ShopCatalog />
          </div>
        </section>
      </main>
    </>
  );
}
