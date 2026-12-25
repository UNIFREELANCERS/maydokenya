import "server-only";
import { getPrismaClient } from "@/server/db/prisma";

export type CatalogueProduct = {
  id: string;
  variantId: string;
  slug: string;
  name: string;
  description: string | null;
  brand: string | null;
  categories: string[];
  price: string;
  compareAtPrice: string | null;
  image: string | null;
  stock: number;
  stockConfirmed: boolean;
  sku: string;
};

export async function listCatalogueProducts(options?: {
  query?: string;
  category?: string;
  brand?: string;
  limit?: number;
}) {
  const prisma = getPrismaClient();
  const query = options?.query?.trim();

  const products = await prisma.product.findMany({
    where: {
      status: "PUBLISHED",
      ...(query
        ? {
            OR: [
              { name: { contains: query, mode: "insensitive" } },
              { description: { contains: query, mode: "insensitive" } },
              { brand: { name: { contains: query, mode: "insensitive" } } },
            ],
          }
        : {}),
      ...(options?.category
        ? { categories: { some: { category: { slug: options.category } } } }
        : {}),
      ...(options?.brand
        ? { brand: { slug: options.brand } }
        : {}),
    },
    include: {
      brand: true,
      categories: { include: { category: true } },
      images: { orderBy: [{ isPrimary: "desc" }, { position: "asc" }] },
      variants: {
        include: {
          inventoryBalances: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: options?.limit ?? 100,
  });

  return products.map((product): CatalogueProduct => {
    const variant = product.variants.find((item) => item.isActive) ?? product.variants[0];
    const stock = variant?.inventoryBalances.reduce(
      (total, balance) => total + balance.onHandQuantity - balance.reservedQuantity,
      0,
    ) ?? 0;
    const stockConfirmed = variant?.inventoryBalances.every(
      (balance) => balance.stockConfirmed,
    ) ?? false;

    return {
      id: product.id,
      variantId: variant?.id ?? "",
      slug: product.slug,
      name: product.name,
      description: product.description,
      brand: product.brand?.name ?? null,
      categories: product.categories.map(({ category }) => category.name),
      price: variant?.price.toString() ?? "0",
      compareAtPrice: variant?.compareAtPrice?.toString() ?? null,
      image: product.images[0]?.secureUrl ?? null,
      stock,
      stockConfirmed,
      sku: variant?.sku ?? "",
    };
  });
}

export async function getCatalogueProduct(slug: string) {
  const prisma = getPrismaClient();
  const product = await prisma.product.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: {
      brand: true,
      categories: { include: { category: true } },
      images: { orderBy: [{ isPrimary: "desc" }, { position: "asc" }] },
      variants: {
        include: {
          inventoryBalances: true,
        },
      },
      specifications: { orderBy: { position: "asc" } },
    },
  });

  if (!product) {
    return null;
  }

  const variants = product.variants.map((variant) => ({
    id: variant.id,
    sku: variant.sku,
    name: variant.name,
    price: variant.price.toString(),
    compareAtPrice: variant.compareAtPrice?.toString() ?? null,
    attributes: variant.attributes,
    stock: variant.inventoryBalances.reduce(
      (total, balance) => total + balance.onHandQuantity - balance.reservedQuantity,
      0,
    ),
    stockConfirmed: variant.inventoryBalances.every(
      (balance) => balance.stockConfirmed,
    ),
  }));

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    description: product.description,
    brand: product.brand?.name ?? null,
    categories: product.categories.map(({ category }) => category.name),
    images: product.images.map((image) => ({
      url: image.secureUrl,
      altText: image.altText,
    })),
    specifications: product.specifications.map((specification) => ({
      name: specification.name,
      value: specification.value,
      unit: specification.unit,
    })),
    variants,
  };
}
