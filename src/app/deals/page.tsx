import type { Metadata } from "next";
import { CategoryPage, makeCategoryMetadata } from "@/components/shop/CategoryPage";
import { listCatalogueProducts } from "@/server/catalog/catalog-service";

export const instant = false;

export const metadata: Metadata = makeCategoryMetadata(
  "Deals",
  "Explore current MAYDO product offers.",
);

export default async function DealsPage() {
  const products = await listCatalogueProducts();
  return (
    <CategoryPage
      title="Deals"
      eyebrow="Selected offers"
      category="All"
      image="/gadgets/allgadgets.svg"
      products={products}
    />
  );
}
