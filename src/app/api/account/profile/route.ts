import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAuth } from "@/server/auth";
import { getPrismaClient } from "@/server/db/prisma";

const profileSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phoneNumber: z.string().trim().max(32).nullable().optional(),
});

export async function PATCH(request: NextRequest) {
  const session = await getAuth().api.getSession({ headers: request.headers });

  if (!session) {
    return NextResponse.json({ error: "Authentication is required." }, { status: 401 });
  }

  const parsed = profileSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid name and phone number." }, { status: 400 });
  }

  const prisma = getPrismaClient();
  const names = parsed.data.name.split(/\s+/);
  await prisma.$transaction([
    prisma.user.update({
      where: { id: session.user.id },
      data: {
        name: parsed.data.name,
        phoneNumber: parsed.data.phoneNumber || null,
      },
    }),
    prisma.customer.upsert({
      where: { userId: session.user.id },
      create: {
        userId: session.user.id,
        firstName: names[0],
        lastName: names.slice(1).join(" ") || null,
      },
      update: {
        firstName: names[0],
        lastName: names.slice(1).join(" ") || null,
      },
    }),
  ]);

  return NextResponse.json({ success: true });
}
