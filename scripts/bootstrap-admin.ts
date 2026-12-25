import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, UserStatus } from "../src/generated/prisma/client";
import { bootstrapOwner } from "../src/server/auth/bootstrap-owner";

async function main() {
  const databaseUrl = process.env.DIRECT_URL || process.env.DATABASE_URL;
  const adminEmail = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
  const staffNumber = process.env.BOOTSTRAP_ADMIN_STAFF_NUMBER?.trim();

  if (!databaseUrl) {
    throw new Error("Set DIRECT_URL or DATABASE_URL before bootstrapping staff.");
  }

  if (!adminEmail || !staffNumber) {
    throw new Error(
      "Set BOOTSTRAP_ADMIN_EMAIL and BOOTSTRAP_ADMIN_STAFF_NUMBER to an existing account.",
    );
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: databaseUrl }),
  });

  try {
    const bootstrapped = await prisma.$transaction(
      async (transaction) => {
        const user = await transaction.user.findUnique({
          where: { email: adminEmail },
          select: { id: true, status: true },
        });

        if (!user || user.status !== UserStatus.ACTIVE) {
          throw new Error("The requested owner account does not exist or is inactive.");
        }

        return bootstrapOwner(transaction, { userId: user.id, staffNumber });
      },
      { maxWait: 15_000, timeout: 120_000 },
    );

    if (!bootstrapped) {
      throw new Error("The initial owner has already been configured.");
    }
  } finally {
    await prisma.$disconnect();
  }
}

void main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
