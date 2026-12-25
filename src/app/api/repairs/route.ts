import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAuth } from "@/server/auth";
import { getPrismaClient } from "@/server/db/prisma";

const repairSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().trim().optional().or(z.literal("")),
  phone: z.string().trim().min(7).max(32),
  deviceType: z.string().trim().min(2).max(80),
  brand: z.string().trim().max(80).optional(),
  model: z.string().trim().max(120).optional(),
  issue: z.string().trim().min(10).max(3000),
});

export async function POST(request: NextRequest) {
  const parsed = repairSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter valid repair enquiry details." }, { status: 400 });
  }

  const session = await getAuth().api.getSession({ headers: request.headers });
  const prisma = getPrismaClient();
  let customerId: string | null = null;

  if (session) {
    const customer = await prisma.customer.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });
    customerId = customer?.id ?? null;
  }

  const repair = await prisma.repairRequest.create({
    data: {
      reference: `MAY-RPR-${Date.now().toString(36).toUpperCase()}`,
      customerId,
      customerName: parsed.data.name,
      customerEmail: parsed.data.email || null,
      customerPhone: parsed.data.phone,
      deviceType: parsed.data.deviceType,
      brand: parsed.data.brand || null,
      model: parsed.data.model || null,
      issueDescription: parsed.data.issue,
    },
  });

  return NextResponse.json(
    { success: true, reference: repair.reference },
    { status: 201 },
  );
}
