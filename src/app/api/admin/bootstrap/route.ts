import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { UserStatus } from "@/generated/prisma/client";
import { getAuth } from "@/server/auth";
import { bootstrapOwner } from "@/server/auth/bootstrap-owner";
import { getPrismaClient } from "@/server/db/prisma";
import { getServerEnv } from "@/server/env";

const bootstrapRequestSchema = z.object({
  token: z.string().min(32).max(512),
});

function matchesToken(candidate: string, configured: string): boolean {
  const candidateHash = createHash("sha256").update(candidate).digest();
  const configuredHash = createHash("sha256").update(configured).digest();
  return timingSafeEqual(candidateHash, configuredHash);
}

function isAllowedOrigin(origin: string, expectedOrigin: string): boolean {
  try {
    return new URL(origin).origin === expectedOrigin;
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  const env = getServerEnv();
  const expectedOrigin = new URL(
    env.BETTER_AUTH_URL ?? request.nextUrl.origin,
  ).origin;
  const requestOrigin = request.headers.get("origin");

  if (!requestOrigin || !isAllowedOrigin(requestOrigin, expectedOrigin)) {
    return NextResponse.json({ error: "Request origin is not allowed." }, {
      status: 403,
    });
  }

  const session = await getAuth().api.getSession({ headers: request.headers });

  if (!session) {
    return NextResponse.json({ error: "Sign in before claiming owner access." }, {
      status: 401,
    });
  }

  if (!env.ADMIN_BOOTSTRAP_TOKEN) {
    return NextResponse.json({ error: "Owner setup is not enabled." }, {
      status: 503,
    });
  }

  let requestBody: unknown;

  try {
    requestBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, {
      status: 400,
    });
  }

  const parsedBody = bootstrapRequestSchema.safeParse(requestBody);

  if (!parsedBody.success) {
    return NextResponse.json({ error: "Enter a valid setup token." }, {
      status: 400,
    });
  }

  if (!matchesToken(parsedBody.data.token, env.ADMIN_BOOTSTRAP_TOKEN)) {
    return NextResponse.json({ error: "The setup token is not valid." }, {
      status: 403,
    });
  }

  const prisma = getPrismaClient();
  const result = await prisma.$transaction(
    async (transaction) => {
      const user = await transaction.user.findUnique({
        where: { id: session.user.id },
        select: { status: true },
      });

      if (!user || user.status !== UserStatus.ACTIVE) {
        return "inactive" as const;
      }

      const existingStaff = await transaction.staffProfile.findUnique({
        where: { userId: session.user.id },
        select: { staffNumber: true },
      });
      const staffNumber =
        existingStaff?.staffNumber ??
        `MAYDO-OWNER-${session.user.id.slice(-8).toUpperCase()}`;
      const created = await bootstrapOwner(transaction, {
        userId: session.user.id,
        staffNumber,
      });

      return created ? ("created" as const) : ("completed" as const);
    },
    { maxWait: 15_000, timeout: 120_000 },
  );

  if (result === "inactive") {
    return NextResponse.json({ error: "This account cannot claim owner access." }, {
      status: 403,
    });
  }

  if (result === "completed") {
    return NextResponse.json({ error: "Owner setup has already been completed." }, {
      status: 409,
    });
  }

  return NextResponse.json({ success: true }, { status: 201 });
}
