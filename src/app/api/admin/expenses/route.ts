import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/server/auth/authorization";
import { getPrismaClient } from "@/server/db/prisma";

const expenseSchema = z.object({
  categoryName: z.string().trim().min(2).max(100),
  description: z.string().trim().min(3).max(500),
  amount: z.coerce.number().positive().finite(),
  incurredAt: z.string().datetime().optional(),
  vendor: z.string().trim().max(120).optional(),
  reference: z.string().trim().max(120).optional(),
});

export async function POST(request: NextRequest) {
  await requirePermission("finance:write", request.headers).catch((error) =>
    Promise.reject(error),
  );

  const parsed = expenseSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter valid expense details." }, { status: 400 });

  const authorization = await requirePermission("finance:write", request.headers);
  const prisma = getPrismaClient();
  const code = parsed.data.categoryName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const expense = await prisma.$transaction(async (transaction) => {
    const category = await transaction.expenseCategory.upsert({
      where: { code },
      create: { code, name: parsed.data.categoryName, isActive: true },
      update: { name: parsed.data.categoryName, isActive: true },
    });
    return transaction.expense.create({
      data: {
        categoryId: category.id,
        description: parsed.data.description,
        amount: parsed.data.amount,
        currency: "KES",
        incurredAt: parsed.data.incurredAt ? new Date(parsed.data.incurredAt) : new Date(),
        status: "PAID",
        vendor: parsed.data.vendor,
        reference: parsed.data.reference,
        createdById: authorization.userId,
      },
    });
  });

  return NextResponse.json({ success: true, expenseId: expense.id }, { status: 201 });
}
