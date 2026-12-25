import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAuth } from "@/server/auth";
import { getPrismaClient } from "@/server/db/prisma";

export async function GET(request: NextRequest) {
  const session = await getAuth().api.getSession({ headers: request.headers });
  if (!session) return NextResponse.json({ variantIds: [] });

  const prisma = getPrismaClient();
  const wishlist = await prisma.wishlist.findUnique({
    where: { customerId: (await prisma.customer.findUniqueOrThrow({ where: { userId: session.user.id } })).id },
    include: { items: { select: { variantId: true } } },
  }).catch(() => null);

  return NextResponse.json({ variantIds: wishlist?.items.map((item) => item.variantId) ?? [] });
}

export async function POST(request: NextRequest) {
  const session = await getAuth().api.getSession({ headers: request.headers });
  if (!session) return NextResponse.json({ error: "Authentication is required." }, { status: 401 });

  const parsed = z.object({
    variantId: z.string().min(1),
    active: z.boolean(),
  }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid wishlist update." }, { status: 400 });

  const prisma = getPrismaClient();
  const customer = await prisma.customer.upsert({
    where: { userId: session.user.id },
    create: { userId: session.user.id },
    update: {},
  });
  const wishlist = await prisma.wishlist.upsert({
    where: { customerId: customer.id },
    create: { customerId: customer.id },
    update: {},
  });

  if (parsed.data.active) {
    await prisma.wishlistItem.upsert({
      where: {
        wishlistId_variantId: {
          wishlistId: wishlist.id,
          variantId: parsed.data.variantId,
        },
      },
      create: { wishlistId: wishlist.id, variantId: parsed.data.variantId },
      update: {},
    });
  } else {
    await prisma.wishlistItem.deleteMany({
      where: { wishlistId: wishlist.id, variantId: parsed.data.variantId },
    });
  }

  return NextResponse.json({ success: true });
}
