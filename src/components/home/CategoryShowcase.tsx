import Link from "next/link";
import Image from "next/image";

const categories = [
  { name: "Smartphones", image: "/gadgets/samsungphones.svg", href: "/shop?category=Gadgets", className: "category-phone" },
  { name: "Laptops & Computers", image: "/gadgets/macbooklaptops.svg", href: "/shop?category=Gadgets", className: "category-laptop" },
  { name: "Audio & Headphones", image: "/gadgets/jblhearphones.svg", href: "/shop?category=Audio", className: "category-audio" },
  { name: "Smartwatches", image: "/gadgets/clockwatch.svg", href: "/shop?category=Smart%20Devices", className: "category-watch" },
  { name: "Accessories", image: "/gadgets/oraimoearpods.svg", href: "/shop?category=Accessories", className: "category-accessories" },
];

export function CategoryShowcase() {
  return (
    <section className="category-showcase" aria-labelledby="category-heading">
      <div className="container">
        <div className="section-heading">
          <div><h2 id="category-heading">Shop by category</h2></div>
          <Link href="/shop" className="text-link">View all products <span aria-hidden="true">→</span></Link>
        </div>
        <div className="category-grid">
          {categories.map((category) => (
            <Link key={category.name} href={category.href} className={`category-card ${category.className}`}>
              <div className="category-card-copy"><h3>{category.name}</h3><span>Shop now <b aria-hidden="true">→</b></span></div>
              <Image src={category.image} alt="" fill sizes="(max-width: 560px) 180px, (max-width: 820px) 240px, 360px" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
