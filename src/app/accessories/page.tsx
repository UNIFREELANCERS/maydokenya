import { CategoryPage, makeCategoryMetadata } from "@/components/shop/CategoryPage";

export const metadata = makeCategoryMetadata("Accessories", "Shop MAYDO accessories.");

export default function AccessoriesPage() {
  return <CategoryPage title="Accessories" eyebrow="Everyday essentials" category="Accessories" image="/gadgets/oraimoearpods.svg" />;
}
