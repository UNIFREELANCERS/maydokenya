import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/server/auth/authorization";
import { getPrismaClient } from "@/server/db/prisma";

const updateSchema = z.object({
  status: z.enum(["OPEN", "IN_PROGRESS", "WAITING_CUSTOMER", "RESOLVED", "CLOSED"]),
  note: z.string().trim().max(3000).optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  await requirePermission("orders:write", request.headers);
  const { id } = await context.params;
  const parsed = updateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid status." }, { status: 400 });

  const prisma = getPrismaClient();
  const ticket = await prisma.supportTicket.update({
    where: { id },
    data: {
      status: parsed.data.status,
      resolvedAt: parsed.data.status === "RESOLVED" || parsed.data.status === "CLOSED" ? new Date() : null,
      notes: parsed.data.note
        ? { create: { body: parsed.data.note, isInternal: true } }
        : undefined,
    },
  });
  return NextResponse.json({ success: true, ticketId: ticket.id });
}
