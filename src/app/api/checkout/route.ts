import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAuth } from "@/server/auth";
import { getPrismaClient } from "@/server/db/prisma";
import { initializePaystackTransaction } from "@/server/payments/paystack";
import { getServerEnv } from "@/server/env";

const checkoutItemSchema = z.object({
  variantId: z.string().cuid(),
  quantity: z.number().int().min(1).max(99),
});

const checkoutSchema = z.object({
  items: z.array(checkoutItemSchema).min(1).max(100),
  name: z.string().trim().min(2).max(100),
  email: z.email().trim(),
  phone: z.string().trim().min(7).max(32),
  county: z.string().trim().min(2).max(80),
  addressLine1: z.string().trim().min(4).max(200),
  addressLine2: z.string().trim().max(200).optional(),
  deliveryInstructions: z.string().trim().max(500).optional(),
  paymentMethod: z.enum(["COD", "MPESA", "CARD", "BANK_TRANSFER"]),
});

export async function POST(request: NextRequest) {
  const parsed = checkoutSchema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json({ error: "Enter valid checkout and delivery details." }, { status: 400 });
  }

  const session = await getAuth().api.getSession({ headers: request.headers });
  const prisma = getPrismaClient();
  const idempotencyKey = request.headers.get("x-idempotency-key");
  if (idempotencyKey) {
    const existing = await prisma.payment.findUnique({
      where: { idempotencyKey: `checkout:${idempotencyKey}` },
      include: { order: true },
    });
    if (existing) {
      return NextResponse.json({
        success: true,
        orderNumber: existing.order.number,
        orderId: existing.orderId,
        total: Number(existing.order.total),
        paymentId: existing.id,
        authorizationUrl:
          typeof existing.metadata === "object" && existing.metadata && "checkoutUrl" in existing.metadata
            ? String(existing.metadata.checkoutUrl)
            : undefined,
        reference: existing.providerReference ?? undefined,
      }, { status: 200 });
    }
  }

  try {
    const result = await prisma.$transaction(
      async (transaction) => {
        const uniqueVariantIds = [...new Set(parsed.data.items.map((item) => item.variantId))];
        const variants = await transaction.productVariant.findMany({
          where: {
            id: { in: uniqueVariantIds },
            isActive: true,
            product: { status: "PUBLISHED" },
          },
          include: {
            product: { include: { categories: { include: { category: true } } } },
            inventoryBalances: true,
          },
        });

        if (variants.length !== uniqueVariantIds.length) {
          throw new Error("One or more products are no longer available.");
        }

        let customerId: string | null = null;
        if (session) {
          const customer = await transaction.customer.upsert({
            where: { userId: session.user.id },
            create: {
              userId: session.user.id,
              firstName: parsed.data.name.split(/\s+/)[0],
              lastName: parsed.data.name.split(/\s+/).slice(1).join(" ") || null,
            },
            update: {},
          });
          customerId = customer.id;
        }

        const subtotal = variants.reduce((total, variant) => {
          const requested = parsed.data.items.find((item) => item.variantId === variant.id);
          return total + Number(variant.price) * (requested?.quantity ?? 0);
        }, 0);
        const deliveryAmount = 0;
        const total = subtotal + deliveryAmount;
        const orderNumber = `MAY-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 1000).toString().padStart(3, "0")}`;

        const order = await transaction.order.create({
          data: {
            number: orderNumber,
            customerId,
            status: "PENDING_PAYMENT",
            currency: "KES",
            subtotal,
            discountAmount: 0,
            taxAmount: 0,
            deliveryAmount,
            total,
            shippingAddressSnapshot: {
              name: parsed.data.name,
              phone: parsed.data.phone,
              county: parsed.data.county,
              addressLine1: parsed.data.addressLine1,
              addressLine2: parsed.data.addressLine2 ?? null,
              instructions: parsed.data.deliveryInstructions ?? null,
            },
            customerEmailSnapshot: parsed.data.email,
            customerPhoneSnapshot: parsed.data.phone,
            customerNameSnapshot: parsed.data.name,
            statusHistory: {
              create: {
                fromStatus: null,
                toStatus: "PENDING_PAYMENT",
                note: "Order created.",
              },
            },
          },
        });

        for (const variant of variants) {
          const requested = parsed.data.items.find((item) => item.variantId === variant.id);
          const quantity = requested?.quantity ?? 0;
          const availableBalance = variant.inventoryBalances.find(
            (balance) => balance.onHandQuantity - balance.reservedQuantity >= quantity,
          );
          const stockConfirmed = variant.inventoryBalances.every(
            (balance) => balance.stockConfirmed,
          );

          if (stockConfirmed && !availableBalance) {
            throw new Error(`Insufficient stock for ${variant.product.name}.`);
          }

          const lineTotal = Number(variant.price) * quantity;
          const orderItem = await transaction.orderItem.create({
            data: {
              orderId: order.id,
              productId: variant.productId,
              variantId: variant.id,
              productNameSnapshot: variant.product.name,
              productSlugSnapshot: variant.product.slug,
              skuSnapshot: variant.sku,
              variantSnapshot: variant.attributes ?? {},
              categorySnapshot: variant.product.categories.map(({ category }) => category.name),
              quantity,
              unitPrice: variant.price,
              unitCost: variant.unitCost,
              discountAmount: 0,
              taxAmount: 0,
              lineTotal,
            },
          });

          if (stockConfirmed && availableBalance) {
            await transaction.inventoryBalance.update({
              where: { id: availableBalance.id },
              data: { reservedQuantity: { increment: quantity } },
            });

            await transaction.stockReservation.create({
              data: {
                orderItemId: orderItem.id,
                inventoryBalanceId: availableBalance.id,
                quantity,
                status: "ACTIVE",
                expiresAt: new Date(Date.now() + 30 * 60 * 1000),
              },
            });
          }
        }

        const payment = await transaction.payment.create({
          data: {
            orderId: order.id,
            method: parsed.data.paymentMethod,
            provider:
              parsed.data.paymentMethod === "MPESA"
                ? "safaricom-daraja"
                : parsed.data.paymentMethod === "COD"
                  ? "cash-on-delivery"
                  : parsed.data.paymentMethod === "BANK_TRANSFER"
                    ? "bank-transfer"
                    : "card-gateway",
            status: "PENDING",
            amount: total,
            currency: "KES",
            idempotencyKey: idempotencyKey
              ? `checkout:${idempotencyKey}`
              : `checkout:${order.id}`,
          },
        });

        await transaction.delivery.create({
          data: {
            orderId: order.id,
            status: "PENDING",
            addressSnapshot: {
              name: parsed.data.name,
              phone: parsed.data.phone,
              county: parsed.data.county,
              addressLine1: parsed.data.addressLine1,
              addressLine2: parsed.data.addressLine2 ?? null,
              instructions: parsed.data.deliveryInstructions ?? null,
            },
          },
        });

        return { orderNumber, orderId: order.id, total, paymentId: payment.id };
      },
      { maxWait: 15_000, timeout: 120_000 },
    );

    if (parsed.data.paymentMethod === "COD") {
      return NextResponse.json({ success: true, ...result }, { status: 201 });
    }

    const env = getServerEnv();
    if (!env.PAYSTACK_SECRET_KEY) {
      return NextResponse.json({
        error: "Paystack is not configured. The order was created but payment is not available.",
        orderNumber: result.orderNumber,
      }, { status: 503 });
    }

    const amountMinor = Math.round(result.total * 100).toString();
    const channel =
      parsed.data.paymentMethod === "MPESA"
        ? "mobile_money"
        : parsed.data.paymentMethod === "BANK_TRANSFER"
          ? "bank"
          : "card";
    const origin = new URL(request.url).origin;
    const paystack = await initializePaystackTransaction({
      email: parsed.data.email,
      amountMinor,
      currency: "KES",
      reference: `maydo-${result.orderId}-${result.paymentId}`,
      callbackUrl: `${origin}/api/payments/paystack/callback`,
      channels: [channel],
      metadata: {
        orderId: result.orderId,
        orderNumber: result.orderNumber,
        phone: parsed.data.phone,
        paymentMethod: parsed.data.paymentMethod,
      },
    });

    await prisma.payment.update({
      where: { id: result.paymentId },
      data: {
        provider: "paystack",
        providerReference: paystack.reference,
        metadata: {
          checkoutUrl: paystack.authorizationUrl,
          channel,
        },
      },
    });

    return NextResponse.json({
      success: true,
      ...result,
      authorizationUrl: paystack.authorizationUrl,
      reference: paystack.reference,
    }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Checkout could not be completed.";
    return NextResponse.json({ error: message }, {
      status: message.startsWith("Insufficient stock") ? 409 : 400,
    });
  }
}
