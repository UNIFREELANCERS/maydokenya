import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { requireDatabaseUrl } from "@/server/env";

const globalForPrisma = globalThis as typeof globalThis & {
  maydoPrisma?: PrismaClient;
};

export function getPrismaClient(): PrismaClient {
  if (globalForPrisma.maydoPrisma) {
    return globalForPrisma.maydoPrisma;
  }

  const adapter = new PrismaPg({ connectionString: requireDatabaseUrl() });
  const client = new PrismaClient({ adapter });
  globalForPrisma.maydoPrisma = client;
  return client;
}
