import "server-only";
import { z } from "zod";

const optionalUrl = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.url().optional(),
);

const optionalSecret = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.string().min(1).optional(),
);

const serverEnvSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    DATABASE_URL: optionalUrl,
    DIRECT_URL: optionalUrl,
    BETTER_AUTH_URL: optionalUrl,
    BETTER_AUTH_SECRET: z.preprocess(
      (value) => (value === "" ? undefined : value),
      z.string().min(32).optional(),
    ),
    GOOGLE_CLIENT_ID: optionalSecret,
    GOOGLE_CLIENT_SECRET: optionalSecret,
    ADMIN_BOOTSTRAP_TOKEN: z.preprocess(
      (value) => (value === "" ? undefined : value),
      z.string().min(32).max(512).optional(),
    ),
    PAYSTACK_MODE: z.preprocess(
      (value) =>
        typeof value === "string"
          ? ({
              production: "live",
              live: "live",
              sandbox: "test",
              test: "test",
            } as Record<string, string>)[value.trim().toLowerCase()] ?? "test"
          : value,
      z.enum(["test", "live"]).default("test"),
    ),
    PAYSTACK_SECRET_KEY: optionalSecret,
    PAYSTACK_WEBHOOK_SECRET: optionalSecret,
    NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY: optionalSecret,
    CLOUDINARY_CLOUD_NAME: optionalSecret,
    CLOUDINARY_API_KEY: optionalSecret,
    CLOUDINARY_API_SECRET: optionalSecret,
  })
  .superRefine((env, context) => {
    if (Boolean(env.GOOGLE_CLIENT_ID) !== Boolean(env.GOOGLE_CLIENT_SECRET)) {
      context.addIssue({
        code: "custom",
        path: [env.GOOGLE_CLIENT_ID ? "GOOGLE_CLIENT_SECRET" : "GOOGLE_CLIENT_ID"],
        message: "Both Google OAuth credentials must be configured together.",
      });
    }

    if (
      env.PAYSTACK_SECRET_KEY &&
      !env.PAYSTACK_SECRET_KEY.startsWith(
        env.PAYSTACK_MODE === "live" ? "sk_live_" : "sk_test_",
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["PAYSTACK_SECRET_KEY"],
        message: `The key must match PAYSTACK_MODE=${env.PAYSTACK_MODE}.`,
      });
    }

  });

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function getServerEnv(): ServerEnv {
  const result = serverEnvSchema.safeParse(process.env);

  if (!result.success) {
    throw new Error(`Invalid server environment: ${z.prettifyError(result.error)}`);
  }

  return result.data;
}

export function requireDatabaseUrl(): string {
  const { DATABASE_URL } = getServerEnv();

  if (!DATABASE_URL) {
    throw new Error("DATABASE_URL is required for database access.");
  }

  return DATABASE_URL;
}
