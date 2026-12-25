import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getCatalogueProduct } from "@/server/catalog/catalog-service";
import { AddProductToCartButton } from "@/components/shop/AddProductToCartButton";

type ProductRouteProps = { params: Promise<{ slug: string }> };

export const instant = false;

export async function generateMetadata({ params }: ProductRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getCatalogueProduct(slug);
  return product
    ? { title: `${product.name} | MAYDO`, description: product.description ?? `${product.name} from MAYDO Kenya.` }
    : { title: "Product not found | MAYDO" };
}

export default async function ProductDetailPage({ params }: ProductRouteProps) {
  const { slug } = await params;
  const product = await getCatalogueProduct(slug);

  if (!product) notFound();
  const defaultVariant = product.variants.find((variant) => variant.stock >= 0) ?? product.variants[0];
  const price = defaultVariant ? Number(defaultVariant.price) : 0;

  return (
    <>
      <SiteHeader />
      <main className="product-detail-page">
        <div className="container product-detail-grid">
          <section className="product-detail-gallery">
            {product.images[0]?.url ? (
              <Image src={product.images[0].url} alt={product.images[0].altText ?? product.name} width={680} height={680} unoptimized priority />
            ) : (
              <div className="product-detail-placeholder">MAYDO</div>
            )}
          </section>
          <section className="product-detail-info">
            <p className="eyebrow">{product.brand ?? "MAYDO"}</p>
            <h1>{product.name}</h1>
            <div className="product-detail-price">KSh {price.toLocaleString("en-KE", { maximumFractionDigits: 2 })}</div>
            {defaultVariant?.compareAtPrice ? (
              <del>KSh {Number(defaultVariant.compareAtPrice).toLocaleString("en-KE")}</del>
            ) : null}
            <p className={`stock-state ${defaultVariant && defaultVariant.stock > 0 ? "in-stock" : "unverified"}`}>
              {defaultVariant?.stockConfirmed
                ? defaultVariant.stock > 0 && defaultVariant.stock <= 5
                  ? `Low stock · ${defaultVariant.stock} available`
                  : defaultVariant.stock > 0
                    ? `In stock · ${defaultVariant.stock} available`
                    : "Out of stock"
                : "Available for ordering"}
            </p>
            <p className="product-detail-description">{product.description}</p>
            <div className="product-detail-actions">
              {defaultVariant ? (
                <AddProductToCartButton variantId={defaultVariant.id} name={product.name} />
              ) : null}
              {defaultVariant ? (
                <Link className="button pay-online-detail-button" href={`/checkout?variant=${defaultVariant.id}`}>
                  Pay online with Paystack
                </Link>
              ) : null}
              {defaultVariant ? (
                <a
                  className="button button-secondary"
                  href={`https://wa.me/254717582998?text=${encodeURIComponent(
                    `Hello MAYDO, I am interested in:\nProduct: ${product.name}\nVariant: ${defaultVariant.name ?? "Standard"}\nQuantity: 1\nPrice: KSh ${price.toLocaleString("en-KE")}\nProduct URL: ${process.env.NEXT_PUBLIC_SITE_URL ?? "https://maydokenya.vercel.app"}/product/${slug}\nPlease confirm availability and delivery.`,
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Order on WhatsApp
                </a>
              ) : null}
              <Link className="button button-secondary" href="/track-order">Track an order</Link>
            </div>
            {product.specifications.length > 0 ? (
              <div className="product-specifications">
                <h2>Specifications</h2>
                {product.specifications.map((specification) => (
                  <div key={specification.name}><span>{specification.name}</span><strong>{specification.value}{specification.unit ? ` ${specification.unit}` : ""}</strong></div>
                ))}
              </div>
            ) : null}
            <div className="product-detail-delivery">
              <strong>Delivery</strong>
              <p>Countrywide delivery across Kenya. Delivery fees and estimated timing are confirmed by MAYDO at checkout.</p>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
