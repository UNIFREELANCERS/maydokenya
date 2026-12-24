import type { Product } from "@/data/products";

const productImages: Record<Product["type"], string> = {
  Headphones: "/gadgets/jblhearphones.svg",
  Speaker: "/gadgets/bt3.svg",
  Watch: "/gadgets/clockwatch.svg",
  Phone: "/gadgets/iphone18promax.svg",
  Earbuds: "/gadgets/oraimoearpods.svg",
  Adapter: "/gadgets/header2.svg",
};

export function getProductImage(product: Pick<Product, "type">): string {
  return productImages[product.type];
}
