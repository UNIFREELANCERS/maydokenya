import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAuth } from "@/server/auth";
import { getPrismaClient } from "@/server/db/prisma";

const supportSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().trim(),
  phone: z.string().trim().max(32).optional(),
  category: z.enum(["Order", "Product", "Delivery", "Payment", "General"]),
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(10).max(3000),
});

export async function POST(request: NextRequest) {
  const parsed = supportSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter valid support request details." }, { status: 400 });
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

  const ticket = await prisma.supportTicket.create({
    data: {
      reference: `MAY-SUP-${Date.now().toString(36).toUpperCase()}`,
      customerId,
      customerName: parsed.data.name,
      customerEmail: parsed.data.email,
      customerPhone: parsed.data.phone,
      category: parsed.data.category,
      subject: parsed.data.subject,
      message: parsed.data.message,
    },
  });

  return NextResponse.json(
    { success: true, reference: ticket.reference },
    { status: 201 },
  );
}
