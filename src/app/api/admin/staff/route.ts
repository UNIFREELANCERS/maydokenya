import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/server/auth/authorization";
import { getPrismaClient } from "@/server/db/prisma";
import { roleDefinitions, permissionDefinitions } from "@/server/auth/permissions";

const staffSchema = z.object({
  email: z.email().trim(),
  staffNumber: z.string().trim().min(2).max(80),
  name: z.string().trim().max(100).optional(),
  jobTitle: z.string().trim().max(100).optional(),
  department: z.string().trim().max(100).optional(),
  roleCode: z.enum([
    "OWNER",
    "CATALOG_MANAGER",
    "FULFILLMENT_MANAGER",
    "FINANCE_MANAGER",
    "CUSTOMER_SUPPORT",
    "ANALYST",
  ]),
  active: z.boolean(),
});

export async function POST(request: NextRequest) {
  const authorization = await requirePermission("staff:write", request.headers);
  const parsed = staffSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter valid staff details." }, { status: 400 });
  }

  const prisma = getPrismaClient();
  try {
    const result = await prisma.$transaction(async (transaction) => {
      const user = await transaction.user.findUnique({
        where: { email: parsed.data.email.toLowerCase() },
        select: { id: true, status: true, name: true },
      });
      if (!user) {
        throw new Error("The account must create or sign in through My Account before staff access is assigned.");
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
          update: { name: roleData.name, description: roleData.description, isSystem: true },
        });
        for (const permissionCode of permissions) {
          const permission = await transaction.permission.findUniqueOrThrow({
            where: { code: permissionCode },
          });
          await transaction.rolePermission.upsert({
            where: { roleId_permissionId: { roleId: role.id, permissionId: permission.id } },
            create: { roleId: role.id, permissionId: permission.id },
            update: {},
          });
        }
      }

      const role = await transaction.role.findUniqueOrThrow({
        where: { code: parsed.data.roleCode },
      });

      await transaction.staffProfile.upsert({
        where: { userId: user.id },
        create: {
          userId: user.id,
          staffNumber: parsed.data.staffNumber,
          jobTitle: parsed.data.jobTitle || null,
          department: parsed.data.department || null,
          active: parsed.data.active,
        },
        update: {
          staffNumber: parsed.data.staffNumber,
          jobTitle: parsed.data.jobTitle || null,
          department: parsed.data.department || null,
          active: parsed.data.active,
        },
      });

      await transaction.userRole.upsert({
        where: { userId_roleId: { userId: user.id, roleId: role.id } },
        create: { userId: user.id, roleId: role.id },
        update: {},
      });

      if (parsed.data.active) {
        await transaction.user.update({
          where: { id: user.id },
          data: { status: "ACTIVE" },
        });
      }

      await transaction.auditLog.create({
        data: {
          actorUserId: authorization.userId,
          action: "STAFF_ACCESS_UPDATED",
          entityType: "StaffProfile",
          entityId: user.id,
          after: {
            email: parsed.data.email,
            staffNumber: parsed.data.staffNumber,
            roleCode: parsed.data.roleCode,
            active: parsed.data.active,
          },
        },
      });

      return { userId: user.id };
    }, { maxWait: 15_000, timeout: 120_000 });

    return NextResponse.json({ success: true, ...result }, { status: 201 });
  } catch (error) {
    return NextResponse.json({
      error: error instanceof Error ? error.message : "Staff access could not be updated.",
    }, { status: 409 });
  }
}
