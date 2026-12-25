import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryPage } from "@/components/shop/CategoryPage";
import { CollectionLandingPage } from "@/components/shop/CollectionLandingPage";
import { collectionPages } from "@/data/collections";
import { listCatalogueProducts } from "@/server/catalog/catalog-service";

type CollectionRouteProps = { params: Promise<{ slug: string }> };

export const instant = false;

export function generateStaticParams() {
  return Object.keys(collectionPages).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: CollectionRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const collection = collectionPages[slug];

  if (!collection) {
    return { title: "Collection not found | MAYDO" };
  }

  return {
    title: `${collection.title} | MAYDO`,
    description: collection.description,
  };
}

export default async function CollectionRoute({ params }: CollectionRouteProps) {
  const { slug } = await params;
  const collection = collectionPages[slug];

  if (!collection) {
    notFound();
  }

  if (collection.kind === "catalog") {
    const products = await listCatalogueProducts({
      category:
        slug === "mobile-phones" ? "mobile-phones" :
        slug === "headphones" ? "headphones-and-headsets" :
        slug === "wireless-earbuds" ? "wireless-earbuds" :
        slug === "speakers" ? "speakers" :
        undefined,
      brand:
        slug === "iphone" ? "apple" :
        slug === "samsung-phones" ? "samsung" :
        slug === "redmi-phones" ? "redmi" :
        undefined,
    });
    return (
      <CategoryPage
        title={collection.title}
        eyebrow={collection.eyebrow}
        category={collection.category}
        image={collection.image}
        productType={collection.productType}
        products={products}
      />
    );
  }

  return (
    <CollectionLandingPage
      title={collection.title}
      eyebrow={collection.eyebrow}
      description={collection.description}
      image={collection.image}
      items={collection.kind === "directory" ? collection.items : undefined}
      availabilityMessage={collection.kind === "image" ? collection.availabilityMessage : undefined}
      browseHref={collection.kind === "image" ? collection.browseHref : undefined}
      browseLabel={collection.kind === "image" ? collection.browseLabel : undefined}
    />
  );
}
