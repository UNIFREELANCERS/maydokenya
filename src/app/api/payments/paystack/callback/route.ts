import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getPrismaClient } from "@/server/db/prisma";
import { verifyPaystackTransaction } from "@/server/payments/paystack";

export async function GET(request: NextRequest) {
  const referenceResult = z.string().min(1).max(100).safeParse(
    request.nextUrl.searchParams.get("reference") ??
    request.nextUrl.searchParams.get("trxref"),
  );
  if (!referenceResult.success) {
    return NextResponse.json({ error: "A Paystack reference is required." }, { status: 400 });
  }
  const reference = referenceResult.data;

  const prisma = getPrismaClient();
  const payment = await prisma.payment.findFirst({
    where: { providerReference: reference },
    include: { order: { include: { items: { include: { reservations: { include: { inventoryBalance: true } } } } } } },
  });
  if (!payment) {
    return NextResponse.json({ error: "Payment transaction not found." }, { status: 404 });
  }

  const verified = await verifyPaystackTransaction(reference);
  if (
    verified.status !== "success" ||
    verified.currency !== "KES" ||
    verified.amountMinor !== Math.round(Number(payment.amount) * 100)
  ) {
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: verified.status === "failed" ? "FAILED" : "ACTION_REQUIRED",
      },
    });
    return NextResponse.redirect(new URL(`/checkout/confirmation?reference=${encodeURIComponent(reference)}&status=failed`, request.url));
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

  return NextResponse.redirect(new URL(`/checkout/confirmation?reference=${encodeURIComponent(reference)}&status=success`, request.url));
}
