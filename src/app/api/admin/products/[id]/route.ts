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
  onHandQuantity: z.coerce.number().int().min(0).optional(),
  reorderLevel: z.coerce.number().int().min(0).optional(),
  imageUrl: z.url().optional().or(z.literal("")),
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
        const slug = parsed.data.brandName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        const brand = await transaction.brand.upsert({
          where: { slug },
          create: { slug, name: parsed.data.brandName, isActive: true },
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
        const slug = parsed.data.categoryName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        const category = await transaction.category.upsert({
          where: { slug },
          create: { slug, name: parsed.data.categoryName, isActive: true },
          update: { name: parsed.data.categoryName, isActive: true },
        });
        await transaction.productCategory.deleteMany({ where: { productId: id } });
        await transaction.productCategory.create({
          data: { productId: id, categoryId: category.id },
        });
      }

      const variant = await transaction.productVariant.findFirst({
        where: { productId: id },
        orderBy: { createdAt: "asc" },
      });

      if (variant && (parsed.data.sku || parsed.data.price || parsed.data.compareAtPrice !== undefined)) {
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

      if (variant && (parsed.data.onHandQuantity !== undefined || parsed.data.reorderLevel !== undefined)) {
        const balance = await transaction.inventoryBalance.findFirst({
          where: { variantId: variant.id },
          orderBy: { updatedAt: "asc" },
        });
        if (balance) {
          await transaction.inventoryBalance.update({
            where: { id: balance.id },
            data: {
              ...(parsed.data.onHandQuantity !== undefined
                ? { onHandQuantity: parsed.data.onHandQuantity }
                : {}),
              ...(parsed.data.reorderLevel !== undefined
                ? { reorderLevel: parsed.data.reorderLevel }
                : {}),
              stockConfirmed:
                parsed.data.onHandQuantity !== undefined ||
                parsed.data.reorderLevel !== undefined
            },
          });
        }
      }

      if (parsed.data.imageUrl) {
        await transaction.productImage.upsert({
          where: {
            provider_publicId: {
              provider: "admin-url",
              publicId: `${updated.slug}-primary`,
            },
          },
          create: {
            productId: id,
            variantId: variant?.id,
            provider: "admin-url",
            publicId: `${updated.slug}-primary`,
            secureUrl: parsed.data.imageUrl,
            altText: updated.name,
            isPrimary: true,
            position: 0,
          },
          update: {
            secureUrl: parsed.data.imageUrl,
            altText: updated.name,
            variantId: variant?.id,
            isPrimary: true,
          },
        });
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

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  await requirePermission("products:write", request.headers);
  const { id } = await context.params;
  const prisma = getPrismaClient();

  try {
    const product = await prisma.product.update({
      where: { id },
      data: { status: "ARCHIVED", archivedAt: new Date() },
    });
    return NextResponse.json({ success: true, productId: product.id, archived: true });
  } catch (error) {
    return NextResponse.json({
      error: error instanceof Error ? error.message : "Product could not be archived.",
    }, { status: 409 });
  }
}
