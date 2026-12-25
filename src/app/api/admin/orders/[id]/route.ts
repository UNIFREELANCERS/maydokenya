import { NextResponse, type NextRequest } from "next/server";
import type { DeliveryStatus, OrderStatus } from "@/generated/prisma/client";
import { z } from "zod";
import { requirePermission } from "@/server/auth/authorization";
import { getPrismaClient } from "@/server/db/prisma";
import { canTransitionOrderStatus } from "@/server/admin/order-workflows";

const orderUpdateSchema = z.object({
  status: z.enum([
    "PENDING",
    "PENDING_PAYMENT",
    "AWAITING_PAYMENT",
    "PAYMENT_VERIFICATION",
    "CONFIRMED",
    "PROCESSING",
    "PACKED",
    "READY_FOR_DISPATCH",
    "DISPATCHED",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "FAILED_DELIVERY",
    "PARTIALLY_FULFILLED",
    "FULFILLED",
    "CANCELLED",
    "RETURN_REQUESTED",
    "RETURNED",
    "REFUNDED",
  ]),
  note: z.string().trim().max(1000).optional(),
  trackingNumber: z.string().trim().max(120).optional(),
  deliveryPerson: z.string().trim().max(120).optional(),
  proofNote: z.string().trim().max(1000).optional(),
  proofUrl: z.string().url().optional().or(z.literal("")),
  codCollected: z.boolean().optional(),
  codAmount: z.coerce.number().positive().finite().optional(),
});

const deliveryStatusByOrderStatus: Partial<Record<OrderStatus, DeliveryStatus>> = {
  READY_FOR_DISPATCH: "READY",
  DISPATCHED: "DISPATCHED",
  OUT_FOR_DELIVERY: "OUT_FOR_DELIVERY",
  DELIVERED: "DELIVERED",
  FAILED_DELIVERY: "FAILED",
  CANCELLED: "CANCELLED",
} as const;

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const authorization = await requirePermission("orders:write", request.headers);
  const { id } = await context.params;
  const parsed = orderUpdateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter valid order update details." }, { status: 400 });
  }

  const prisma = getPrismaClient();
  const result = await prisma.$transaction(async (transaction) => {
    const order = await transaction.order.findUnique({
      where: { id },
      include: { payments: true, deliveries: { orderBy: { createdAt: "asc" } } },
    });
    if (!order) return { error: "Order not found.", status: 404 as const };

    const nextStatus = parsed.data.status;
    if (!canTransitionOrderStatus(order.status, nextStatus)) {
      return {
        error: `Order cannot move from ${order.status.replaceAll("_", " ")} to ${nextStatus.replaceAll("_", " ")}.`,
        status: 409 as const,
      };
    }
    if (
      nextStatus === "CANCELLED" &&
      order.payments.some((payment) => payment.status === "SUCCEEDED")
    ) {
      return {
        error: "This order has a successful payment. A refund must be handled before it can be cancelled.",
        status: 409 as const,
      };
    }

    const delivery = order.deliveries[0];
    if (nextStatus === "DELIVERED" && !delivery) {
      return { error: "This order has no delivery record to confirm.", status: 409 as const };
    }
    if (
      nextStatus === "DELIVERED" &&
      order.status !== "DELIVERED" &&
      !parsed.data.deliveryPerson?.trim() &&
      !delivery?.assignedStaffId
    ) {
      return { error: "Enter the delivery person's name before confirming delivery.", status: 400 as const };
    }
    if (
      nextStatus === "DELIVERED" &&
      order.status !== "DELIVERED" &&
      !parsed.data.proofNote?.trim() &&
      !parsed.data.proofUrl
    ) {
      return { error: "Add a delivery proof note or proof URL before confirming delivery.", status: 400 as const };
    }
    if ((parsed.data.codCollected || parsed.data.codAmount !== undefined) && nextStatus !== "DELIVERED") {
      return { error: "Cash collection can only be recorded while confirming delivery.", status: 400 as const };
    }

    const codPayment = order.payments.find((payment) => payment.method === "COD");
    if (parsed.data.codCollected && !codPayment) {
      return { error: "Cash collection can only be recorded for a cash-on-delivery payment.", status: 400 as const };
    }
    if (
      nextStatus === "DELIVERED" &&
      codPayment &&
      codPayment.status !== "SUCCEEDED" &&
      !parsed.data.codCollected
    ) {
      return { error: "Record the cash-on-delivery payment before confirming delivery.", status: 400 as const };
    }
    if (parsed.data.codCollected && codPayment) {
      if (parsed.data.codAmount === undefined) {
        return { error: "Enter the amount collected in cash.", status: 400 as const };
      }
      if (Math.abs(parsed.data.codAmount - Number(codPayment.amount)) > 0.01) {
        return { error: "The collected amount must match the order's cash-on-delivery amount.", status: 400 as const };
      }
    }

    const now = new Date();
    await transaction.order.update({
      where: { id },
      data: {
        status: nextStatus,
        ...(parsed.data.codCollected && codPayment ? { paidAt: now } : {}),
        ...(nextStatus === "CANCELLED" ? {
          cancelledAt: now,
          cancellationReason: parsed.data.note || null,
        } : {}),
      },
    });
    if (nextStatus !== order.status) {
      await transaction.orderStatusHistory.create({
        data: {
          orderId: id,
          fromStatus: order.status,
          toStatus: nextStatus,
          actorUserId: authorization.userId,
          note: parsed.data.note,
        },
      });
    }

    if (nextStatus === "CANCELLED") {
      const reservations = await transaction.stockReservation.findMany({
        where: { orderItem: { orderId: id }, status: "ACTIVE" },
      });
      for (const reservation of reservations) {
        await transaction.inventoryBalance.update({
          where: { id: reservation.inventoryBalanceId },
          data: { reservedQuantity: { decrement: reservation.quantity } },
        });
        await transaction.stockReservation.update({
          where: { id: reservation.id },
          data: { status: "RELEASED", releasedAt: now },
        });
      }
    }

    if (delivery) {
      const deliveryStatus = deliveryStatusByOrderStatus[nextStatus];
      await transaction.delivery.update({
        where: { id: delivery.id },
        data: {
          ...(parsed.data.trackingNumber ? { trackingNumber: parsed.data.trackingNumber } : {}),
          ...(deliveryStatus ? { status: deliveryStatus } : {}),
          ...(nextStatus === "DISPATCHED" ? { dispatchedAt: now } : {}),
          ...(nextStatus === "DELIVERED" ? {
            assignedStaffId: delivery.assignedStaffId ?? authorization.userId,
            deliveredAt: delivery.deliveredAt ?? now,
            proofNote: parsed.data.proofNote ?? delivery.proofNote,
            proofUrl: parsed.data.proofUrl || delivery.proofUrl,
            codCollected: parsed.data.codCollected ?? delivery.codCollected,
            codCollectedAt: parsed.data.codCollected
              ? delivery.codCollectedAt ?? now
              : delivery.codCollectedAt,
            codAmount: parsed.data.codAmount ?? delivery.codAmount,
          } : {}),
        },
      });
    }

    if (nextStatus === "DELIVERED" && order.status !== "DELIVERED" && delivery) {
      await transaction.deliveryAttempt.create({
        data: {
          deliveryId: delivery.id,
          actorUserId: authorization.userId,
          status: "DELIVERED",
          reason: parsed.data.deliveryPerson?.trim()
            ? `Delivery completed by ${parsed.data.deliveryPerson.trim()}`
            : "Delivery completed",
          proofUrl: parsed.data.proofUrl || null,
          notes: parsed.data.proofNote,
        },
      });
      if (parsed.data.codCollected && codPayment && codPayment.status !== "SUCCEEDED") {
        await transaction.payment.update({
          where: { id: codPayment.id },
          data: { status: "SUCCEEDED", succeededAt: now },
        });
      }
    }

    return { success: true as const };
  });

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json(result);
}
