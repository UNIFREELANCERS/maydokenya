import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/server/auth/authorization";
import { getPrismaClient } from "@/server/db/prisma";

const settingsSchema = z.object({
  name: z.string().trim().min(2).max(160),
  address: z.string().trim().min(5).max(300),
  mondaySaturdayHours: z.string().trim().min(3).max(100),
  sundayHours: z.string().trim().min(3).max(100),
  mapsUrl: z.url().optional().or(z.literal("")),
  instagramUrl: z.url().optional().or(z.literal("")),
  facebookUrl: z.url().optional().or(z.literal("")),
  mpesaPaybill: z.string().trim().max(20).optional(),
  mpesaAccount: z.string().trim().max(20).optional(),
  deliveryScope: z.string().trim().min(3).max(200),
  whatsappNumber: z.string().trim().max(30).optional(),
  whatsappDefaultGreeting: z.string().trim().max(300).optional(),
  whatsappProductMessage: z.string().trim().max(500).optional(),
  whatsappOrderMessage: z.string().trim().max(500).optional(),
  whatsappSupportMessage: z.string().trim().max(500).optional(),
  whatsappFloatingEnabled: z.boolean().optional(),
});

export async function POST(request: NextRequest) {
  const authorization = await requirePermission("settings:write", request.headers);
  const parsed = settingsSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter valid store settings." }, { status: 400 });
  }

  const prisma = getPrismaClient();
  await prisma.storeSetting.upsert({
    where: { key: "store.business" },
    create: {
      key: "store.business",
      value: {
        name: parsed.data.name,
        address: parsed.data.address,
        openingHours: {
          mondaySaturday: parsed.data.mondaySaturdayHours,
          sunday: parsed.data.sundayHours,
        },
        mapsUrl: parsed.data.mapsUrl || null,
        instagramUrl: parsed.data.instagramUrl || null,
        facebookUrl: parsed.data.facebookUrl || null,
        mpesaPaybill: parsed.data.mpesaPaybill || null,
        mpesaAccount: parsed.data.mpesaAccount || null,
        deliveryScope: parsed.data.deliveryScope,
        currency: "KES",
        whatsappNumber: parsed.data.whatsappNumber || "254717582998",
        whatsappDefaultGreeting: parsed.data.whatsappDefaultGreeting || "Hello MAYDO, I would like assistance with your products.",
        whatsappProductMessage: parsed.data.whatsappProductMessage || "Hello MAYDO, I am interested in:",
        whatsappOrderMessage: parsed.data.whatsappOrderMessage || "Hello MAYDO, I need help with an order:",
        whatsappSupportMessage: parsed.data.whatsappSupportMessage || "Hello MAYDO, I need customer support.",
        whatsappFloatingEnabled: parsed.data.whatsappFloatingEnabled ?? true,
      },
      updatedById: authorization.userId,
    },
    update: {
      value: {
        name: parsed.data.name,
        address: parsed.data.address,
        openingHours: {
          mondaySaturday: parsed.data.mondaySaturdayHours,
          sunday: parsed.data.sundayHours,
        },
        mapsUrl: parsed.data.mapsUrl || null,
        instagramUrl: parsed.data.instagramUrl || null,
        facebookUrl: parsed.data.facebookUrl || null,
        mpesaPaybill: parsed.data.mpesaPaybill || null,
        mpesaAccount: parsed.data.mpesaAccount || null,
        deliveryScope: parsed.data.deliveryScope,
        currency: "KES",
        whatsappNumber: parsed.data.whatsappNumber || "254717582998",
        whatsappDefaultGreeting: parsed.data.whatsappDefaultGreeting || "Hello MAYDO, I would like assistance with your products.",
        whatsappProductMessage: parsed.data.whatsappProductMessage || "Hello MAYDO, I am interested in:",
        whatsappOrderMessage: parsed.data.whatsappOrderMessage || "Hello MAYDO, I need help with an order:",
        whatsappSupportMessage: parsed.data.whatsappSupportMessage || "Hello MAYDO, I need customer support.",
        whatsappFloatingEnabled: parsed.data.whatsappFloatingEnabled ?? true,
      },
      updatedById: authorization.userId,
    },
  });

  return NextResponse.json({ success: true });
}
