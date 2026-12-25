import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getPrismaClient } from "@/server/db/prisma";

const querySchema = z.object({
  ids: z.string().min(1).max(4000),
});

export async function GET(request: NextRequest) {
  const parsed = querySchema.safeParse({
    ids: request.nextUrl.searchParams.get("ids") ?? "",
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "Product identifiers are required." }, { status: 400 });
  }

  const ids = parsed.data.ids.split(",").filter(Boolean).slice(0, 100);
  const prisma = getPrismaClient();
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: ids }, isActive: true, product: { status: "PUBLISHED" } },
    include: {
      product: { include: { images: { orderBy: [{ isPrimary: "desc" }, { position: "asc" }] } } },
      inventoryBalances: true,
    },
  });

  return NextResponse.json({
    items: variants.map((variant) => ({
      variantId: variant.id,
      productId: variant.productId,
      name: variant.product.name,
      image: variant.product.images[0]?.secureUrl ?? null,
      price: variant.price.toString(),
      stock: variant.inventoryBalances.reduce(
        (total, balance) => total + balance.onHandQuantity - balance.reservedQuantity,
        0,
      ),
      stockConfirmed: variant.inventoryBalances.every(
        (balance) => balance.stockConfirmed,
      ),
      sku: variant.sku,
    })),
  });
}
