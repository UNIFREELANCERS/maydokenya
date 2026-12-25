import type { Metadata } from "next";
import Image from "next/image";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ShopCatalog } from "@/components/shop/ShopCatalog";
import type { Product } from "@/data/products";
import type { CatalogueProduct } from "@/server/catalog/catalog-service";

type Category = "All" | "Gadgets" | "Accessories" | "Audio" | "Smart Devices";

export function makeCategoryMetadata(title: string, description: string) {
  return { title: `${title} | MAYDO`, description } as Metadata;
}

export function CategoryPage({ title, eyebrow, category, image = "/gadgets/allgadgets.svg", productType, products = [] }: {
  title: string;
  eyebrow: string;
  category: Category;
  image?: string;
  productType?: Product["type"];
  products?: CatalogueProduct[];
}) {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="shop-heading shop-heading-hero">
          <div className="shop-heading-backdrop" aria-hidden="true" />
          <div className="container shop-heading-inner">
            <div><p>{eyebrow}</p><h1>{title}</h1><span>Explore carefully selected technology for work, home and everyday life.</span></div>
            <Image src={image} alt="" fill sizes="(max-width: 820px) 260px, 520px" />
          </div>
        </section>
        <section className="shop-section"><div className="container"><ShopCatalog initialCategory={category} initialProductType={productType} products={products} /></div></section>
      </main>
    </>
  );
}
