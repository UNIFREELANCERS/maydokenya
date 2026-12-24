import type { Metadata } from "next";
import { CategoryPage, makeCategoryMetadata } from "@/components/shop/CategoryPage";

export const metadata: Metadata = makeCategoryMetadata(
  "New Arrivals",
  "Discover the latest additions to the MAYDO catalogue.",
);

export default function NewArrivalsPage() {
  return (
    <CategoryPage
      title="New arrivals"
      eyebrow="Just added"
      category="All"
      initialBadge="New"
      image="/gadgets/allgadgets.svg"
    />
  );
}
