import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/server/auth/authorization";
import { getPrismaClient } from "@/server/db/prisma";

const updateSchema = z.object({
  name: z.string().trim().min(2).max(160).optional(),
  description: z.string().trim().max(5000).nullable().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
  brandName: z.string().trim().max(100).optional(),
  categoryName: z.string().trim().max(100).optional(),
  sku: z.string().trim().min(2).max(80).optional(),
  price: z.coerce.number().positive().finite().optional(),
  compareAtPrice: z.coerce.number().positive().finite().nullable().optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  await requirePermission("products:write", request.headers);
  const { id } = await context.params;
  const parsed = updateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter valid product update details." }, { status: 400 });
  }

  const prisma = getPrismaClient();
  try {
    const product = await prisma.$transaction(async (transaction) => {
      let brandId: string | null | undefined;
      if (parsed.data.brandName) {
        const brand = await transaction.brand.upsert({
          where: { slug: parsed.data.brandName.toLowerCase().replace(/[^a-z0-9]+/g, "-") },
          create: {
            slug: parsed.data.brandName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
            name: parsed.data.brandName,
            isActive: true,
          },
          update: { name: parsed.data.brandName, isActive: true },
        });
        brandId = brand.id;
      }

      const updated = await transaction.product.update({
        where: { id },
        data: {
          ...(parsed.data.name ? { name: parsed.data.name } : {}),
          ...(parsed.data.description !== undefined ? { description: parsed.data.description } : {}),
          ...(parsed.data.status ? { status: parsed.data.status } : {}),
          ...(brandId !== undefined ? { brandId } : {}),
        },
      });

      if (parsed.data.categoryName) {
        const categorySlug = parsed.data.categoryName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        const category = await transaction.category.upsert({
          where: { slug: categorySlug },
          create: { slug: categorySlug, name: parsed.data.categoryName, isActive: true },
          update: { name: parsed.data.categoryName, isActive: true },
        });
        await transaction.productCategory.deleteMany({ where: { productId: id } });
        await transaction.productCategory.create({
          data: { productId: id, categoryId: category.id },
        });
      }

      if (parsed.data.sku || parsed.data.price || parsed.data.compareAtPrice !== undefined) {
        const variant = await transaction.productVariant.findFirst({
          where: { productId: id },
          orderBy: { createdAt: "asc" },
        });
        if (variant) {
          await transaction.productVariant.update({
            where: { id: variant.id },
            data: {
              ...(parsed.data.sku ? { sku: parsed.data.sku } : {}),
              ...(parsed.data.price ? { price: parsed.data.price } : {}),
              ...(parsed.data.compareAtPrice !== undefined
                ? { compareAtPrice: parsed.data.compareAtPrice }
                : {}),
            },
          });
        }
      }

      return updated;
    });

    return NextResponse.json({ success: true, productId: product.id });
  } catch (error) {
    return NextResponse.json({
      error: error instanceof Error ? error.message : "Product could not be updated.",
    }, { status: 409 });
  }
}
