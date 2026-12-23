import { ShowcaseProduct } from "./ShowcaseProduct";
import type { ShowcaseProductConfig } from "./ShowcaseProduct";

const heroProducts: ShowcaseProductConfig[] = [
  {
    id: "macbook",
    name: "MacBook laptop",
    image: "/gadgets/macbooklaptops.svg",
    x: 77,
    bottom: 206,
    width: 300,
    height: 170,
    zIndex: 2,
    rotation: -3,
    mobile: { x: 66, bottom: 420, width: 270, height: 160 },
  },
  {
    id: "samsung-phones",
    name: "Samsung smartphone collection",
    image: "/gadgets/samsungphones.svg",
    x: 72,
    bottom: 150,
    width: 336,
    height: 190,
    zIndex: 5,
    rotation: 1,
    mobile: { x: 66, bottom: 382, width: 290, height: 180 },
  },
  {
    id: "jbl-headphones",
    name: "JBL headphones",
    image: "/gadgets/jblhearphones.svg",
    x: 20,
    bottom: 128,
    width: 245,
    height: 278,
    zIndex: 6,
    rotation: -6,
    mobile: { x: 37, bottom: 346, width: 290, height: 270 },
  },
  {
    id: "iphone",
    name: "Premium smartphone",
    image: "/gadgets/iphone18promax.svg",
    x: 51,
    bottom: 112,
    width: 258,
    height: 330,
    zIndex: 8,
    rotation: 3,
    mobile: { x: 54, bottom: 310, width: 270, height: 300 },
  },
  {
    id: "smartwatch",
    name: "Smartwatch",
    image: "/gadgets/clockwatch.svg",
    x: 34,
    bottom: 24,
    width: 145,
    height: 145,
    zIndex: 9,
    rotation: 6,
    mobile: { x: 42, bottom: 445, width: 155, height: 155 },
  },
  {
    id: "oraimo-earbuds",
    name: "Oraimo wireless earbuds with charging case",
    image: "/gadgets/oraimoearpods.svg",
    x: 75,
    bottom: 23,
    width: 150,
    height: 150,
    zIndex: 10,
    rotation: -3,
    mobile: { x: 69, bottom: 445, width: 165, height: 165 },
  },
];

export function HeroProductShowcase() {
  return (
    <div className="hero-product-showcase" role="group" aria-label="MAYDO product showcase">
      {heroProducts.map((product) => (
        <ShowcaseProduct key={product.id} product={product} />
      ))}
    </div>
  );
}
