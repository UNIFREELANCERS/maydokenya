import { createHmac, timingSafeEqual } from "node:crypto";

type PaystackSigningSecrets = {
  webhookSecret?: string;
  secretKey?: string;
};

const SIGNATURE_TOLERANCE_SECONDS = 300;

function verifyTimestampedSignature(
  rawBody: Uint8Array,
  header: string,
  secret: string,
  nowSeconds: number,
): boolean {
  let timestamp: number | undefined;
  const signatures: string[] = [];

  for (const part of header.split(",")) {
    const separator = part.indexOf("=");
    if (separator < 0) continue;

    const key = part.slice(0, separator).trim();
    const value = part.slice(separator + 1).trim();

    if (key === "t") {
      if (timestamp !== undefined || !/^\d+$/.test(value)) return false;
      timestamp = Number(value);
      if (!Number.isSafeInteger(timestamp)) return false;
    } else if (key === "v1") {
      const signatureSeparator = value.indexOf(":");
      if (signatureSeparator < 1) continue;
      const digest = value.slice(signatureSeparator + 1);
      if (/^[0-9a-f]{128}$/.test(digest)) signatures.push(digest);
    }
  }

  if (
    timestamp === undefined ||
    signatures.length === 0 ||
    Math.abs(nowSeconds - timestamp) > SIGNATURE_TOLERANCE_SECONDS
  ) {
    return false;
  }

  const expected = createHmac("sha512", secret)
    .update(`${timestamp}.`, "utf8")
    .update(rawBody)
    .digest();

  return signatures.some((signature) =>
    timingSafeEqual(expected, Buffer.from(signature, "hex")),
  );
}

export function verifyPaystackWebhookSignature(
  rawBody: Uint8Array,
  headers: Headers,
  secrets: PaystackSigningSecrets,
  nowSeconds = Math.floor(Date.now() / 1000),
): boolean {
  const timestampedHeader = headers.get("paystack-signature");
  if (
    timestampedHeader &&
    secrets.webhookSecret &&
    verifyTimestampedSignature(
      rawBody,
      timestampedHeader,
      secrets.webhookSecret,
      nowSeconds,
    )
  ) {
    return true;
  }

  const legacyHeader = headers.get("x-paystack-signature");
  if (!legacyHeader || !secrets.secretKey || !/^[0-9a-f]{128}$/.test(legacyHeader)) {
    return false;
  }

  const supplied = Buffer.from(legacyHeader, "hex");
  const expected = createHmac("sha512", secrets.secretKey).update(rawBody).digest();
  return supplied.length === expected.length && timingSafeEqual(expected, supplied);
}
