import type { Metadata } from "next";
import { CategoryPage, makeCategoryMetadata } from "@/components/shop/CategoryPage";

export const metadata: Metadata = makeCategoryMetadata(
  "Deals",
  "Explore current MAYDO product offers.",
);

export default function DealsPage() {
  return (
    <CategoryPage
      title="Deals"
      eyebrow="Selected offers"
      category="All"
      initialBadge="Sale"
      image="/gadgets/allgadgets.svg"
    />
  );
}
