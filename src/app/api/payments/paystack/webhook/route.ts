import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getServerEnv } from "@/server/env";
import { getPrismaClient } from "@/server/db/prisma";
import { verifyPaystackWebhookSignature } from "@/server/payments/paystack-signature";

export async function POST(request: NextRequest) {
  const env = getServerEnv();
  const rawBody = new Uint8Array(await request.arrayBuffer());
  const valid = verifyPaystackWebhookSignature(
    rawBody,
    request.headers,
    { webhookSecret: env.PAYSTACK_WEBHOOK_SECRET, secretKey: env.PAYSTACK_SECRET_KEY },
  );
  if (!valid) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  const payload = z.object({
    event: z.string(),
    data: z.object({
      reference: z.string().min(1),
      status: z.string(),
      amount: z.number().int().nonnegative(),
      currency: z.string(),
    }),
  }).parse(JSON.parse(new TextDecoder().decode(rawBody)));

  if (payload.event !== "charge.success") {
    return NextResponse.json({ received: true });
  }

  const prisma = getPrismaClient();
  const payment = await prisma.payment.findFirst({
    where: { providerReference: payload.data.reference },
    include: { order: { include: { items: { include: { reservations: { include: { inventoryBalance: true } } } } } } },
  });
  if (!payment) {
    return NextResponse.json({ received: true });
  }
  if (
    payload.data.currency !== "KES" ||
    payload.data.amount !== Math.round(Number(payment.amount) * 100)
  ) {
    return NextResponse.json({ received: true });
  }

  await prisma.$transaction(async (transaction) => {
    const current = await transaction.payment.findUnique({ where: { id: payment.id } });
    if (!current || current.status === "SUCCEEDED") return;
    await transaction.payment.update({
      where: { id: payment.id },
      data: { status: "SUCCEEDED", succeededAt: new Date() },
    });
    await transaction.order.update({
      where: { id: payment.orderId },
      data: { status: "CONFIRMED", paidAt: new Date() },
    });

    for (const item of payment.order.items) {
      if (!item.variantId) continue;
      for (const reservation of item.reservations) {
        if (reservation.status !== "ACTIVE") continue;
        await transaction.inventoryBalance.update({
          where: { id: reservation.inventoryBalanceId },
          data: {
            onHandQuantity: { decrement: reservation.quantity },
            reservedQuantity: { decrement: reservation.quantity },
          },
        });
        await transaction.stockMovement.create({
          data: {
            variantId: item.variantId,
            locationId: reservation.inventoryBalance.locationId,
            inventoryBalanceId: reservation.inventoryBalanceId,
            type: "SALE",
            quantityDelta: -reservation.quantity,
            unitCost: item.unitCost,
            orderItemId: item.id,
          },
        });
        await transaction.stockReservation.update({
          where: { id: reservation.id },
          data: { status: "CONSUMED" },
        });
      }
    }
  });

  return NextResponse.json({ received: true });
}
