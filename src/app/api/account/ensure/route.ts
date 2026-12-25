import { NextResponse, type NextRequest } from "next/server";
import { getAuth } from "@/server/auth";
import { getPrismaClient } from "@/server/db/prisma";

export async function POST(request: NextRequest) {
  const session = await getAuth().api.getSession({ headers: request.headers });

  if (!session) {
    return NextResponse.json({ error: "Authentication is required." }, { status: 401 });
  }

  const prisma = getPrismaClient();
  await prisma.customer.upsert({
    where: { userId: session.user.id },
    create: {
      userId: session.user.id,
      firstName: session.user.name?.split(" ")[0] ?? null,
      lastName: session.user.name?.split(" ").slice(1).join(" ") || null,
    },
    update: {
      firstName: session.user.name?.split(" ")[0] ?? null,
      lastName: session.user.name?.split(" ").slice(1).join(" ") || null,
    },
  });

  return NextResponse.json({ success: true });
}
