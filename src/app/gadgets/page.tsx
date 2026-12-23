import { CategoryPage, makeCategoryMetadata } from "@/components/shop/CategoryPage";

export const metadata = makeCategoryMetadata("Gadgets", "Shop MAYDO gadgets and mobile technology.");

export default function GadgetsPage() {
  return <CategoryPage title="Gadgets" eyebrow="Mobile and computing" category="Gadgets" image="/gadgets/samsungphones.svg" />;
}
