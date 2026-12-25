"use client";

import { useMemo, useState } from "react";
import type { CatalogueProduct } from "@/server/catalog/catalog-service";
import { ProductCard } from "./ProductCard";

const categories = ["All", "Gadgets", "Accessories", "Audio", "Smart Devices"] as const;

export function ShopCatalog({ products = [], initialCategory = "All", initialProductType }: {
  products?: CatalogueProduct[];
  initialCategory?: (typeof categories)[number];
  initialProductType?: string;
}) {
  const [category, setCategory] = useState<(typeof categories)[number]>(initialCategory);
  const [sort, setSort] = useState("featured");

  const baseProducts = useMemo(() => products, [products]);

  const visibleProducts = useMemo(() => {
    const filtered = baseProducts.filter((product) => {
      const categoryMatch =
        category === "All" ||
        product.categories.some((item) =>
          item.toLowerCase().includes(category.toLowerCase()) ||
          category.toLowerCase().includes(item.toLowerCase()),
        );
      const typeMatch =
        !initialProductType ||
        product.name.toLowerCase().includes(initialProductType.toLowerCase());
      return categoryMatch && typeMatch;
    });
    if (sort === "price-low") return [...filtered].sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === "price-high") return [...filtered].sort((a, b) => Number(b.price) - Number(a.price));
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
              <b>{item === "All" ? baseProducts.length : baseProducts.filter((product) => product.categories.some((categoryName) => categoryName.toLowerCase().includes(item.toLowerCase()) || item.toLowerCase().includes(categoryName.toLowerCase()))).length}</b>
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
