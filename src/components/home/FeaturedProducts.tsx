import Link from "next/link";
import { listCatalogueProducts } from "@/server/catalog/catalog-service";
import { ProductCard } from "@/components/shop/ProductCard";

export async function FeaturedProducts() {
  const products = await listCatalogueProducts({ limit: 4 });
  return (
    <section className="featured-products" aria-labelledby="featured-heading">
      <div className="container">
        <div className="section-heading">
          <div><p>Curated for everyday life</p><h2 id="featured-heading">Featured products</h2></div>
          <Link href="/shop" className="text-link">View all products <span aria-hidden="true">→</span></Link>
        </div>
        <div className="product-grid homepage-product-grid">
          {products.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </div>
    </section>
  );
}
