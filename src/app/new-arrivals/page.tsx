import type { Metadata } from "next";
import { CategoryPage, makeCategoryMetadata } from "@/components/shop/CategoryPage";
import { listCatalogueProducts } from "@/server/catalog/catalog-service";

export const instant = false;

export const metadata: Metadata = makeCategoryMetadata(
  "New Arrivals",
  "Discover the latest additions to the MAYDO catalogue.",
);

export default async function NewArrivalsPage() {
  const products = await listCatalogueProducts();
  return (
    <CategoryPage
      title="New arrivals"
      eyebrow="Just added"
      category="All"
      image="/gadgets/allgadgets.svg"
      products={products}
    />
  );
}
