import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/server/auth/authorization";
import { getPrismaClient } from "@/server/db/prisma";

const updateSchema = z.object({
  status: z.enum(["RECEIVED", "ASSESSING", "APPROVED", "IN_PROGRESS", "READY", "COLLECTED", "CANCELLED"]),
  estimateAmount: z.coerce.number().positive().finite().nullable().optional(),
  internalNotes: z.string().trim().max(3000).optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  await requirePermission("orders:write", request.headers);
  const { id } = await context.params;
  const parsed = updateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter valid repair details." }, { status: 400 });

  const prisma = getPrismaClient();
  const repair = await prisma.repairRequest.update({
    where: { id },
    data: {
      status: parsed.data.status,
      estimateAmount: parsed.data.estimateAmount,
      internalNotes: parsed.data.internalNotes,
      resolvedAt: ["READY", "COLLECTED", "CANCELLED"].includes(parsed.data.status) ? new Date() : null,
    },
  });
  return NextResponse.json({ success: true, repairId: repair.id });
}
