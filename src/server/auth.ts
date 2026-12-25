import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { getPrismaClient } from "@/server/db/prisma";
import { getServerEnv } from "@/server/env";

function createAuth() {
  const {
    BETTER_AUTH_SECRET,
    BETTER_AUTH_URL,
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
    NODE_ENV,
  } = getServerEnv();

  if (!BETTER_AUTH_SECRET) {
    throw new Error("BETTER_AUTH_SECRET is required for authentication.");
  }

  if (!BETTER_AUTH_URL && NODE_ENV === "production") {
    throw new Error("BETTER_AUTH_URL is required in production.");
  }

  return betterAuth({
    ...(BETTER_AUTH_URL ? { baseURL: BETTER_AUTH_URL } : {}),
    secret: BETTER_AUTH_SECRET,
    database: prismaAdapter(getPrismaClient(), {
      provider: "postgresql",
    }),
    ...(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET
      ? {
          socialProviders: {
            google: {
              clientId: GOOGLE_CLIENT_ID,
              clientSecret: GOOGLE_CLIENT_SECRET,
            },
          },
        }
      : {}),
    emailAndPassword: {
      enabled: true,
    },
  });
}

type AuthInstance = ReturnType<typeof createAuth>;
let authInstance: AuthInstance | undefined;

export function getAuth(): AuthInstance {
  if (!authInstance) {
    authInstance = createAuth();
  }

  return authInstance;
}
