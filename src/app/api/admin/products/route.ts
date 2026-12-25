import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/server/auth/authorization";
import { getPrismaClient } from "@/server/db/prisma";
import { AuthorizationError } from "@/server/auth/authorization";

const productSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  description: z.string().trim().max(5000).optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  brandName: z.string().trim().max(100).optional(),
  categoryName: z.string().trim().max(100).optional(),
  sku: z.string().trim().min(2).max(80),
  price: z.coerce.number().positive().finite(),
  compareAtPrice: z.coerce.number().positive().finite().nullable().optional(),
  onHandQuantity: z.coerce.number().int().min(0).max(1000000).optional(),
  reorderLevel: z.coerce.number().int().min(0).max(1000000).optional(),
  imageUrl: z.url().optional().or(z.literal("")),
});

export async function POST(request: NextRequest) {
  try {
    await requirePermission("products:write", request.headers);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Forbidden." }, { status: error instanceof AuthorizationError ? error.status : 403 });
  }

  const parsed = productSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter valid product details." }, { status: 400 });

  const prisma = getPrismaClient();
  const data = parsed.data;
  const slug = data.slug ?? data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  try {
    const product = await prisma.$transaction(async (transaction) => {
      let brandId: string | null = null;
      if (data.brandName) {
        const brandSlug = data.brandName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        const brand = await transaction.brand.upsert({
          where: { slug: brandSlug },
          create: { slug: brandSlug, name: data.brandName, isActive: true },
          update: { name: data.brandName, isActive: true },
        });
        brandId = brand.id;
      }

      let categoryId: string | null = null;
      if (data.categoryName) {
        const categorySlug = data.categoryName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        const category = await transaction.category.upsert({
          where: { slug: categorySlug },
          create: { slug: categorySlug, name: data.categoryName, isActive: true },
          update: { name: data.categoryName, isActive: true },
        });
        categoryId = category.id;
      }

      const created = await transaction.product.create({
        data: {
          slug,
          name: data.name,
          description: data.description,
          status: data.status,
          brandId,
        },
      });

      if (categoryId) {
        await transaction.productCategory.create({
          data: { productId: created.id, categoryId },
        });
      }

      const variant = await transaction.productVariant.create({
        data: {
          productId: created.id,
          sku: data.sku,
          name: "Standard",
          price: data.price,
          compareAtPrice: data.compareAtPrice ?? null,
          currency: "KES",
          isActive: true,
        },
      });

      let location = await transaction.inventoryLocation.findFirst({
        where: { isActive: true },
        orderBy: { createdAt: "asc" },
      });
      if (!location) {
        location = await transaction.inventoryLocation.create({
          data: { code: "MAIN-NAIROBI", name: "Main Store - Kilimani", county: "Nairobi", isActive: true },
        });
      }

      await transaction.inventoryBalance.create({
        data: {
          variantId: variant.id,
          locationId: location.id,
          onHandQuantity: data.onHandQuantity ?? 0,
          reservedQuantity: 0,
          reorderLevel: data.reorderLevel ?? 5,
          stockConfirmed: true,
        },
      });

      if (data.imageUrl) {
        const publicId = `${slug}-primary`;
        await transaction.productImage.upsert({
          where: { provider_publicId: { provider: "admin-url", publicId } },
          create: {
            productId: created.id,
            variantId: variant.id,
            provider: "admin-url",
            publicId,
            secureUrl: data.imageUrl,
            altText: data.name,
            isPrimary: true,
            position: 0,
          },
          update: { secureUrl: data.imageUrl, altText: data.name, variantId: variant.id },
        });
      }

      return created;
    });

    return NextResponse.json({ success: true, productId: product.id }, { status: 201 });
  } catch (error) {
    return NextResponse.json({
      error: error instanceof Error ? error.message : "Product could not be created.",
    }, { status: 409 });
  }
}
