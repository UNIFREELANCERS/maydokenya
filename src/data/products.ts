export type Product = {
  id: number;
  name: string;
  category: "Gadgets" | "Accessories" | "Audio" | "Smart Devices";
  type: "Headphones" | "Speaker" | "Watch" | "Phone" | "Earbuds" | "Adapter";
  price: number;
  originalPrice?: number;
  badge?: "New" | "Popular" | "Sale";
};

export const products: Product[] = [
  { id: 1, name: "Studio Wireless Headphones", category: "Audio", type: "Headphones", price: 129, originalPrice: 159, badge: "Sale" },
  { id: 2, name: "Pulse Smart Watch", category: "Smart Devices", type: "Watch", price: 189, badge: "Popular" },
  { id: 3, name: "Arc Mini Speaker", category: "Audio", type: "Speaker", price: 79, badge: "New" },
  { id: 4, name: "Nova Mobile", category: "Gadgets", type: "Phone", price: 649 },
  { id: 5, name: "Airfit Pro Earbuds", category: "Audio", type: "Earbuds", price: 99, originalPrice: 119, badge: "Sale" },
  { id: 6, name: "Core Desk Charger", category: "Accessories", type: "Adapter", price: 49, badge: "New" },
  { id: 7, name: "Signal Over-Ear Headphones", category: "Audio", type: "Headphones", price: 149 },
  { id: 8, name: "Trace Fitness Watch", category: "Smart Devices", type: "Watch", price: 119, badge: "Popular" },
];
