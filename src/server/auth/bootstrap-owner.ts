import type { Prisma } from "@/generated/prisma/client";
import {
  permissionDefinitions,
  roleDefinitions,
} from "@/server/auth/permissions";

export const OWNER_BOOTSTRAP_SETTING_KEY = "security.ownerBootstrapCompleted";

const OWNER_BOOTSTRAP_LOCK_ID = 742801965;

export async function bootstrapOwner(
  transaction: Prisma.TransactionClient,
  input: { userId: string; staffNumber: string },
): Promise<boolean> {
  await transaction.$queryRaw`SELECT pg_advisory_xact_lock(${OWNER_BOOTSTRAP_LOCK_ID})`;

  const completed = await transaction.storeSetting.findUnique({
    where: { key: OWNER_BOOTSTRAP_SETTING_KEY },
    select: { key: true },
  });

  if (completed) {
    return false;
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
    where: { userId: input.userId },
    create: {
      userId: input.userId,
      staffNumber: input.staffNumber,
      active: true,
    },
    update: { staffNumber: input.staffNumber, active: true },
  });

  await transaction.userRole.upsert({
    where: {
      userId_roleId: {
        userId: input.userId,
        roleId: ownerRole.id,
      },
    },
    create: { userId: input.userId, roleId: ownerRole.id },
    update: {},
  });

  await transaction.storeSetting.create({
    data: {
      key: OWNER_BOOTSTRAP_SETTING_KEY,
      value: { completedAt: new Date().toISOString() },
      updatedById: input.userId,
    },
  });

  return true;
}
