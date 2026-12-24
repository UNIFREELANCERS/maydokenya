import "server-only";
import { headers } from "next/headers";
import { UserStatus } from "@/generated/prisma/client";
import { getAuth } from "@/server/auth";
import { getPrismaClient } from "@/server/db/prisma";
import type { PermissionCode } from "@/server/auth/permissions";

export class AuthorizationError extends Error {
  constructor(
    public readonly status: 401 | 403,
    message: string,
  ) {
    super(message);
    this.name = "AuthorizationError";
  }
}

export async function getAuthorizationContext(requestHeaders?: Headers) {
  const resolvedHeaders = requestHeaders ?? (await headers());
  const session = await getAuth().api.getSession({ headers: resolvedHeaders });

  if (!session) {
    return null;
  }

  const user = await getPrismaClient().user.findUnique({
    where: { id: session.user.id },
    select: {
      status: true,
      staff: { select: { active: true } },
      roles: {
        select: {
          role: {
            select: {
              permissions: {
                select: {
                  permission: {
                    select: { code: true },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  if (
    !user ||
    user.status !== UserStatus.ACTIVE ||
    !user.staff?.active
  ) {
    return null;
  }

  const permissions = new Set(
    user.roles.flatMap(({ role }) =>
      role.permissions.map(({ permission }) => permission.code),
    ),
  );

  return {
    userId: session.user.id,
    email: session.user.email,
    name: session.user.name,
    permissions,
  };
}

export async function requirePermission(
  permissionCode: PermissionCode,
  requestHeaders?: Headers,
) {
  const authorization = await getAuthorizationContext(requestHeaders);

  if (!authorization) {
    throw new AuthorizationError(401, "Authentication is required.");
  }

  if (!authorization.permissions.has(permissionCode)) {
    throw new AuthorizationError(403, "You do not have permission to do this.");
  }

  return authorization;
}
