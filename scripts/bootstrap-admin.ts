import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, UserStatus } from "../src/generated/prisma/client";
import {
  permissionDefinitions,
  roleDefinitions,
} from "../src/server/auth/permissions";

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
  await prisma.$transaction(async (transaction) => {
    const user = await transaction.user.findUnique({
      where: { email: adminEmail },
      select: { id: true, status: true },
    });

    if (!user || user.status !== UserStatus.ACTIVE) {
      throw new Error("The requested owner account does not exist or is inactive.");
    }

    for (const permission of permissionDefinitions) {
      await transaction.permission.upsert({
        where: { code: permission.code },
        create: permission,
        update: { description: permission.description },
      });
    }

    for (const roleDefinition of roleDefinitions) {
      const { permissions, ...roleData } = roleDefinition;
      const role = await transaction.role.upsert({
        where: { code: roleData.code },
        create: { ...roleData, isSystem: true },
        update: {
          name: roleData.name,
          description: roleData.description,
          isSystem: true,
        },
      });

      for (const permissionCode of permissions) {
        const permission = await transaction.permission.findUniqueOrThrow({
          where: { code: permissionCode },
          select: { id: true },
        });

        await transaction.rolePermission.upsert({
          where: {
            roleId_permissionId: {
              roleId: role.id,
              permissionId: permission.id,
            },
          },
          create: {
            roleId: role.id,
            permissionId: permission.id,
          },
          update: {},
        });
      }
    }

    const ownerRole = await transaction.role.findUniqueOrThrow({
      where: { code: "OWNER" },
      select: { id: true },
    });

    await transaction.staffProfile.upsert({
      where: { userId: user.id },
      create: { userId: user.id, staffNumber, active: true },
      update: { staffNumber, active: true },
    });

    await transaction.userRole.upsert({
      where: {
        userId_roleId: {
          userId: user.id,
          roleId: ownerRole.id,
        },
      },
      create: { userId: user.id, roleId: ownerRole.id },
      update: {},
    });
  });
} finally {
  await prisma.$disconnect();
}
