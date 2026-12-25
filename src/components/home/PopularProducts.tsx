import Link from "next/link";
import { listCatalogueProducts } from "@/server/catalog/catalog-service";
import { ProductCard } from "@/components/shop/ProductCard";

export async function PopularProducts() {
  const products = await listCatalogueProducts({ limit: 8 });
  return (
    <section className="popular-products" aria-labelledby="popular-heading">
      <div className="container">
        <div className="section-heading">
          <div><p>Selected favorites</p><h2 id="popular-heading">Popular picks</h2></div>
          <Link href="/shop" className="text-link">View all products <span aria-hidden="true">→</span></Link>
        </div>
        <div className="product-grid homepage-product-grid">
          {products.slice(4).map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </div>
    </section>
  );
}
