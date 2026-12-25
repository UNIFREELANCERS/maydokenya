import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/server/auth/authorization";
import { getPrismaClient } from "@/server/db/prisma";

const campaignSchema = z.object({
  name: z.string().trim().min(2).max(160),
  channel: z.enum(["EMAIL", "WHATSAPP", "IN_APP"]),
  audience: z.string().trim().max(300).optional(),
  subject: z.string().trim().max(300).optional(),
  content: z.string().trim().min(2).max(5000),
  status: z.enum(["DRAFT", "ACTIVE", "PAUSED", "ENDED"]).default("DRAFT"),
});

export async function POST(request: NextRequest) {
  await requirePermission("marketing:write", request.headers);
  const parsed = campaignSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter valid campaign details." }, { status: 400 });
  }
  const prisma = getPrismaClient();
  const campaign = await prisma.campaign.create({ data: parsed.data });
  return NextResponse.json({ success: true, campaignId: campaign.id }, { status: 201 });
}
