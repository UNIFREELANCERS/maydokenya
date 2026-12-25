import { NextResponse } from "next/server";
import { getPrismaClient } from "@/server/db/prisma";

export async function GET() {
  const prisma = getPrismaClient();
  const setting = await prisma.storeSetting.findUnique({
    where: { key: "store.business" },
  });
  const value = (setting?.value as Record<string, unknown> | undefined) ?? {};
  return NextResponse.json({
    whatsappNumber: typeof value.whatsappNumber === "string" ? value.whatsappNumber : "254717582998",
    whatsappDefaultGreeting:
      typeof value.whatsappDefaultGreeting === "string"
        ? value.whatsappDefaultGreeting
        : "Hello MAYDO, I would like assistance with your products.",
    whatsappFloatingEnabled: value.whatsappFloatingEnabled !== false,
  });
}
