import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/server/auth/authorization";
import { getPrismaClient } from "@/server/db/prisma";

const adjustmentSchema = z.object({
  quantityDelta: z.coerce.number().int().optional(),
  onHandQuantity: z.coerce.number().int().min(0).optional(),
  reorderLevel: z.coerce.number().int().min(0).optional(),
  reason: z.string().trim().min(3).max(500),
});

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ balanceId: string }> },
) {
  const authorization = await requirePermission("inventory:write", request.headers);
  const { balanceId } = await context.params;
  const parsed = adjustmentSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid inventory adjustment." }, { status: 400 });

  const prisma = getPrismaClient();
  const movement = await prisma.$transaction(async (transaction) => {
    const balance = await transaction.inventoryBalance.findUnique({
      where: { id: balanceId },
      include: { variant: true },
    });
    if (!balance) throw new Error("Inventory balance not found.");

    const quantityDelta = parsed.data.onHandQuantity !== undefined
      ? parsed.data.onHandQuantity - balance.onHandQuantity
      : parsed.data.quantityDelta ?? 0;
    const nextQuantity = parsed.data.onHandQuantity ?? balance.onHandQuantity + quantityDelta;
    if (nextQuantity < 0) throw new Error("Adjustment would make stock negative.");

    await transaction.inventoryBalance.update({
      where: { id: balanceId },
      data: {
        onHandQuantity: nextQuantity,
        stockConfirmed: true,
        ...(parsed.data.reorderLevel !== undefined
          ? { reorderLevel: parsed.data.reorderLevel }
          : {}),
      },
    });

    return transaction.stockMovement.create({
      data: {
        variantId: balance.variantId,
        locationId: balance.locationId,
        inventoryBalanceId: balance.id,
        type: "ADJUSTMENT",
        quantityDelta,
        unitCost: balance.variant.unitCost,
        actorUserId: authorization.userId,
        reason: parsed.data.reason,
      },
    });
  });

  return NextResponse.json({ success: true, movementId: movement.id });
}
