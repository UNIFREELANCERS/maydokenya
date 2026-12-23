import { CategoryPage, makeCategoryMetadata } from "@/components/shop/CategoryPage";

export const metadata = makeCategoryMetadata("Smart Devices", "Shop MAYDO smart devices.");

export default function SmartDevicesPage() {
  return <CategoryPage title="Smart Devices" eyebrow="Connected everyday technology" category="Smart Devices" image="/gadgets/clockwatch.svg" />;
}
