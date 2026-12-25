import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAuth } from "@/server/auth";
import { getPrismaClient } from "@/server/db/prisma";

const addressSchema = z.object({
  label: z.string().trim().max(40).optional(),
  recipient: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(32),
  county: z.string().trim().min(2).max(80),
  subcounty: z.string().trim().max(80).optional(),
  addressLine1: z.string().trim().min(4).max(200),
  addressLine2: z.string().trim().max(200).optional(),
  postalCode: z.string().trim().max(20).optional(),
  isDefault: z.boolean().optional(),
});

export async function GET(request: NextRequest) {
  const session = await getAuth().api.getSession({ headers: request.headers });
  if (!session) return NextResponse.json({ error: "Authentication is required." }, { status: 401 });

  const prisma = getPrismaClient();
  const customer = await prisma.customer.findUnique({
    where: { userId: session.user.id },
    include: { addresses: { orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] } },
  });
  return NextResponse.json({ addresses: customer?.addresses ?? [] });
}

export async function POST(request: NextRequest) {
  const session = await getAuth().api.getSession({ headers: request.headers });
  if (!session) return NextResponse.json({ error: "Authentication is required." }, { status: 401 });

  const parsed = addressSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter valid address details." }, { status: 400 });

  const prisma = getPrismaClient();
  const customer = await prisma.customer.upsert({
    where: { userId: session.user.id },
    create: { userId: session.user.id },
    update: {},
  });

  const address = await prisma.$transaction(async (transaction) => {
    if (parsed.data.isDefault) {
      await transaction.customerAddress.updateMany({
        where: { customerId: customer.id, isDefault: true },
        data: { isDefault: false },
      });
    }

    return transaction.customerAddress.create({
      data: {
        customerId: customer.id,
        label: parsed.data.label,
        recipient: parsed.data.recipient,
        phone: parsed.data.phone,
        county: parsed.data.county,
        subcounty: parsed.data.subcounty,
        addressLine1: parsed.data.addressLine1,
        addressLine2: parsed.data.addressLine2,
        postalCode: parsed.data.postalCode,
        isDefault: parsed.data.isDefault ?? false,
      },
    });
  });

  return NextResponse.json({ success: true, address }, { status: 201 });
}
