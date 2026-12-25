import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/server/auth/authorization";
import { getPrismaClient } from "@/server/db/prisma";
import {
  aggregateReturnQuantities,
  validateReturnQuantities,
} from "@/server/admin/order-workflows";

const requestSchema = z.object({
  orderId: z.string().trim().min(1),
  reason: z.string().trim().min(3).max(1000),
  items: z.array(z.object({
    orderItemId: z.string().trim().min(1),
    quantity: z.number().int().positive(),
  })).min(1),
});

export async function POST(request: NextRequest) {
  const authorization = await requirePermission("refunds:write", request.headers);
  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter valid return details." }, { status: 400 });
  }

  const requestedQuantities = aggregateReturnQuantities(parsed.data.items);

  const prisma = getPrismaClient();
  const result = await prisma.$transaction(async (transaction) => {
    const order = await transaction.order.findUnique({
      where: { id: parsed.data.orderId },
      include: {
        items: true,
        returnRequests: {
          where: { status: { notIn: ["REJECTED", "COMPLETED"] } },
          include: { items: true },
        },
      },
    });
    if (!order) return { error: "Order not found.", status: 404 as const };
    if (order.status !== "DELIVERED" && order.status !== "FULFILLED") {
      return {
        error: "A return can only be requested for an order that has been delivered.",
        status: 409 as const,
      };
    }

    const purchasedQuantities = new Map(order.items.map((item) => [item.id, item.quantity]));
    const alreadyReturned = new Map<string, number>();
    for (const returnRequest of order.returnRequests) {
      for (const item of returnRequest.items) {
        alreadyReturned.set(
          item.orderItemId,
          (alreadyReturned.get(item.orderItemId) ?? 0) + item.quantity,
        );
      }
    }
    const quantityError = validateReturnQuantities(
      requestedQuantities,
      purchasedQuantities,
      alreadyReturned,
    );
    if (quantityError === "item-not-in-order") {
      return { error: "Each return item must belong to the selected order.", status: 400 as const };
    }
    if (quantityError === "quantity-exceeded") {
      return {
        error: "The requested return quantity exceeds the amount purchased or already returned.",
        status: 400 as const,
      };
    }

    const reference = `RET-${Date.now().toString(36).toUpperCase()}-${randomUUID()
      .slice(0, 8)
      .toUpperCase()}`;
    const returnRequest = await transaction.returnRequest.create({
      data: {
        reference,
        orderId: order.id,
        customerId: order.customerId,
        reason: parsed.data.reason,
        items: {
          create: [...requestedQuantities].map(([orderItemId, quantity]) => ({
            orderItemId,
            quantity,
            condition: "UNKNOWN",
          })),
        },
      },
    });

    await transaction.order.update({
      where: { id: order.id },
      data: { status: "RETURN_REQUESTED" },
    });
    await transaction.orderStatusHistory.create({
      data: {
        orderId: order.id,
        fromStatus: order.status,
        toStatus: "RETURN_REQUESTED",
        actorUserId: authorization.userId,
        note: `Return requested: ${parsed.data.reason}`,
      },
    });

    return {
      success: true as const,
      returnRequestId: returnRequest.id,
      reference: returnRequest.reference,
    };
  });

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json(result, { status: 201 });
}
