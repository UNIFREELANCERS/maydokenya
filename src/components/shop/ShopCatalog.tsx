"use client";

import { useMemo, useState } from "react";
import { products, type Product } from "@/data/products";
import { ProductCard } from "./ProductCard";

const categories = ["All", "Gadgets", "Accessories", "Audio", "Smart Devices"] as const;

export function ShopCatalog({ initialCategory = "All", initialProductType, initialBadge }: {
  initialCategory?: (typeof categories)[number];
  initialProductType?: Product["type"];
  initialBadge?: Product["badge"];
}) {
  const [category, setCategory] = useState<(typeof categories)[number]>(initialCategory);
  const [sort, setSort] = useState("featured");

  const baseProducts = useMemo(
    () => products.filter((product) => !initialBadge || product.badge === initialBadge),
    [initialBadge],
  );

  const visibleProducts = useMemo(() => {
    const filtered = baseProducts.filter((product) =>
      (category === "All" || product.category === category) &&
      (category !== "Audio" || !initialProductType || product.type === initialProductType),
    );
    if (sort === "price-low") return filtered.sort((a, b) => a.price - b.price);
    if (sort === "price-high") return filtered.sort((a, b) => b.price - a.price);
    if (sort === "name") return filtered.sort((a, b) => a.name.localeCompare(b.name));
    return filtered;
  }, [baseProducts, category, sort, initialProductType]);

  return (
    <div className="shop-catalog">
      <aside className="shop-filters" aria-label="Product filters">
        <p className="filter-title">Category</p>
        <div className="filter-options">
          {categories.map((item) => (
            <button key={item} type="button" className={category === item ? "active" : ""} onClick={() => setCategory(item)}>
              <span>{item}</span>
              <b>{item === "All" ? baseProducts.length : baseProducts.filter((product) => product.category === item).length}</b>
            </button>
          ))}
        </div>
      </aside>
      <div className="shop-results">
        <div className="shop-toolbar">
          <p><strong>{visibleProducts.length}</strong> products</p>
          <label>
            <span>Sort by</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="featured">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Name</option>
            </select>
          </label>
        </div>
        <div className="product-grid">
          {visibleProducts.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
        {visibleProducts.length === 0 && (
          <p className="catalog-empty">No products match this selection yet.</p>
        )}
      </div>
    </div>
  );
}
