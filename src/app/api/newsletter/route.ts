import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getPrismaClient } from "@/server/db/prisma";

export async function POST(request: NextRequest) {
  const parsed = z.object({ email: z.email() }).safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const prisma = getPrismaClient();
  const existing = await prisma.storeSetting.findUnique({
    where: { key: "newsletter.subscribers" },
  });
  const current = existing?.value;
  const subscribers =
    Array.isArray(current)
      ? current.filter((item): item is string => typeof item === "string")
      : [];
  const normalized = parsed.data.email.toLowerCase();
  if (!subscribers.includes(normalized)) {
    await prisma.storeSetting.upsert({
      where: { key: "newsletter.subscribers" },
      create: { key: "newsletter.subscribers", value: [...subscribers, normalized] },
      update: { value: [...subscribers, normalized] },
    });
  }

  return NextResponse.json({ success: true });
}
