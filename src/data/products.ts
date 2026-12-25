export type Product = {
  id: number;
  name: string;
  category: "Gadgets" | "Accessories" | "Audio" | "Smart Devices";
  type: "Headphones" | "Speaker" | "Watch" | "Phone" | "Earbuds" | "Adapter";
  price: number;
  originalPrice?: number;
  badge?: "New" | "Popular" | "Sale";
};

export const products: Product[] = [];
