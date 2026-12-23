import { CategoryPage, makeCategoryMetadata } from "@/components/shop/CategoryPage";

export const metadata = makeCategoryMetadata("Audio", "Shop MAYDO headphones and audio devices.");

export default function AudioPage() {
  return <CategoryPage title="Audio" eyebrow="Sound that moves" category="Audio" image="/gadgets/jblhearphones.svg" />;
}
