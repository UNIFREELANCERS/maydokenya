import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/server/auth/authorization";
import { getPrismaClient } from "@/server/db/prisma";

const orderUpdateSchema = z.object({
  status: z.enum([
    "PENDING_PAYMENT",
    "CONFIRMED",
    "PROCESSING",
    "PARTIALLY_FULFILLED",
    "FULFILLED",
    "CANCELLED",
    "REFUNDED",
  ]),
  note: z.string().trim().max(1000).optional(),
  trackingNumber: z.string().trim().max(120).optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const authorization = await requirePermission("orders:write", request.headers);
  const { id } = await context.params;
  const parsed = orderUpdateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid order status." }, { status: 400 });

  const prisma = getPrismaClient();
  const result = await prisma.$transaction(async (transaction) => {
    const order = await transaction.order.findUnique({ where: { id } });
    if (!order) throw new Error("Order not found.");

    await transaction.order.update({ where: { id }, data: { status: parsed.data.status } });
    await transaction.orderStatusHistory.create({
      data: {
        orderId: id,
        fromStatus: order.status,
        toStatus: parsed.data.status,
        actorUserId: authorization.userId,
        note: parsed.data.note,
      },
    });

    if (parsed.data.status === "CANCELLED") {
      const reservations = await transaction.stockReservation.findMany({
        where: { orderItem: { orderId: id }, status: "ACTIVE" },
        include: { inventoryBalance: true },
      });
      for (const reservation of reservations) {
        await transaction.inventoryBalance.update({
          where: { id: reservation.inventoryBalanceId },
          data: { reservedQuantity: { decrement: reservation.quantity } },
        });
        await transaction.stockReservation.update({
          where: { id: reservation.id },
          data: { status: "RELEASED", releasedAt: new Date() },
        });
      }
    }

    if (parsed.data.trackingNumber) {
      const delivery = await transaction.delivery.findFirst({ where: { orderId: id } });
      if (delivery) {
        await transaction.delivery.update({
          where: { id: delivery.id },
          data: {
            trackingNumber: parsed.data.trackingNumber,
            status: parsed.data.status === "FULFILLED" ? "DELIVERED" : "DISPATCHED",
            dispatchedAt: new Date(),
            deliveredAt: parsed.data.status === "FULFILLED" ? new Date() : null,
          },
        });
      }
    }
    return true;
  });

  return NextResponse.json({ success: result });
}
