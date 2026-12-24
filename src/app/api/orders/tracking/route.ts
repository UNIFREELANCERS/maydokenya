import { z } from "zod";
import { getAuth } from "@/server/auth";
import { getPrismaClient } from "@/server/db/prisma";

const trackingRequestSchema = z.object({
  orderNumber: z.string().trim().min(1).max(50),
});

export async function POST(request: Request) {
  let requestBody: unknown;

  try {
    requestBody = await request.json();
  } catch {
    return Response.json({ error: "Provide a valid order number." }, { status: 400 });
  }

  const parsed = trackingRequestSchema.safeParse(requestBody);
  if (!parsed.success) {
    return Response.json({ error: "Provide a valid order number." }, { status: 400 });
  }

  const session = await getAuth().api.getSession({ headers: request.headers });
  if (!session) {
    return Response.json({ error: "Sign in to your MAYDO account to track orders." }, { status: 401 });
  }

  const { orderNumber } = parsed.data;
  const order = await getPrismaClient().order.findFirst({
    where: {
      number: orderNumber,
      customer: { is: { userId: session.user.id } },
    },
    select: {
      number: true,
      status: true,
      placedAt: true,
      total: true,
      currency: true,
      deliveries: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: {
          status: true,
          trackingNumber: true,
        },
      },
    },
  });

  if (!order) {
    return Response.json(
      { error: "We could not find an order matching those details." },
      { status: 404 },
    );
  }

  const delivery = order.deliveries[0] ?? null;

  return Response.json({
    order: {
      number: order.number,
      status: order.status,
      placedAt: order.placedAt.toISOString(),
      total: order.total.toString(),
      currency: order.currency,
      delivery: delivery
        ? {
            status: delivery.status,
            trackingNumber: delivery.trackingNumber,
          }
        : null,
    },
  });
}
