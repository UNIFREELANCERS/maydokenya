import "server-only";
import { z } from "zod";
import { getServerEnv } from "@/server/env";

const envelopeSchema = z.object({
  status: z.boolean(),
  message: z.string().optional(),
  data: z.unknown().optional(),
});

const initializeInputSchema = z.object({
  email: z.email(),
  amountMinor: z.string().max(12).regex(/^[1-9]\d*$/),
  currency: z.literal("KES"),
  reference: z.string().min(1).max(100).regex(/^[-A-Za-z0-9.=]+$/),
  callbackUrl: z.url(),
  metadata: z.record(z.string(), z.unknown()).optional(),
  channels: z.array(z.enum(["card", "bank", "mobile_money"])).optional(),
});

const transactionSchema = z.object({
  reference: z.string().min(1),
  amount: z.number().int().nonnegative().refine(Number.isSafeInteger),
  currency: z.string().length(3),
  status: z.string().min(1),
});

export class PaystackApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "PaystackApiError";
  }
}

async function requestPaystack(
  path: string,
  init: Pick<RequestInit, "method" | "body">,
): Promise<unknown> {
  const { PAYSTACK_SECRET_KEY } = getServerEnv();

  if (!PAYSTACK_SECRET_KEY) {
    throw new Error("PAYSTACK_SECRET_KEY is required to process card payments.");
  }

  const response = await fetch(`https://api.paystack.co${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
      "Cache-Control": "no-cache",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const parsedEnvelope = envelopeSchema.safeParse(await response.json());

  if (
    !response.ok ||
    !parsedEnvelope.success ||
    !parsedEnvelope.data.status ||
    parsedEnvelope.data.data === undefined
  ) {
    const detail = parsedEnvelope.success
      ? parsedEnvelope.data.message ?? "The provider rejected the request."
      : "The provider returned an invalid response.";
    throw new PaystackApiError(
      `Paystack request failed (HTTP ${response.status}): ${detail}`,
      response.status,
    );
  }

  return parsedEnvelope.data.data;
}

export async function initializePaystackTransaction(input: {
  email: string;
  amountMinor: string;
  currency: "KES";
  reference: string;
  callbackUrl: string;
  metadata?: Record<string, unknown>;
  channels?: ("card" | "bank" | "mobile_money")[];
}) {
  const validatedInput = initializeInputSchema.parse(input);

  if (BigInt(validatedInput.amountMinor) < BigInt(300)) {
    throw new Error("Paystack KES card transactions must be at least KES 3.00.");
  }

  const data = z
    .object({
      authorization_url: z.url(),
      access_code: z.string().min(1),
      reference: z.string().min(1),
    })
    .parse(
      await requestPaystack("/transaction/initialize", {
        method: "POST",
        body: JSON.stringify({
          email: validatedInput.email,
          amount: validatedInput.amountMinor,
          currency: validatedInput.currency,
          reference: validatedInput.reference,
          callback_url: validatedInput.callbackUrl,
          metadata: JSON.stringify(validatedInput.metadata ?? {}),
          ...(validatedInput.channels ? { channels: validatedInput.channels } : {}),
        }),
      }),
    );

  if (
    new URL(data.authorization_url).protocol !== "https:" ||
    data.reference !== validatedInput.reference
  ) {
    throw new Error("Paystack returned an unexpected checkout response.");
  }

  return {
    authorizationUrl: data.authorization_url,
    accessCode: data.access_code,
    reference: data.reference,
  };
}

export async function verifyPaystackTransaction(reference: string) {
  const validatedReference = z
    .string()
    .min(1)
    .max(100)
    .regex(/^[-A-Za-z0-9.=]+$/)
    .parse(reference);
  const transaction = transactionSchema.parse(
    await requestPaystack(
      `/transaction/verify/${encodeURIComponent(validatedReference)}`,
      { method: "GET" },
    ),
  );

  if (transaction.reference !== validatedReference) {
    throw new Error("Paystack returned a transaction for a different reference.");
  }

  return {
    reference: transaction.reference,
    amountMinor: transaction.amount,
    currency: transaction.currency,
    status: transaction.status,
  };
}
