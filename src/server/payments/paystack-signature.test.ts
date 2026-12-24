import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import { verifyPaystackWebhookSignature } from "./paystack-signature";

const rawBody = Buffer.from('{"event":"charge.success","data":{"reference":"order-1"}}');
const webhookSecret = "whsec_test_signing_secret";
const secretKey = "sk_test_paystack_secret";
const timestamp = 1_800_000_000;

function timestampedHeader(
  body: Uint8Array,
  secret: string,
  signedAt = timestamp,
) {
  const digest = createHmac("sha512", secret)
    .update(`${signedAt}.`, "utf8")
    .update(body)
    .digest("hex");
  return `t=${signedAt},v1=whsec_test:${digest}`;
}

test("accepts a valid timestamped Paystack signature", () => {
  const headers = new Headers({
    "paystack-signature": timestampedHeader(rawBody, webhookSecret),
  });

  assert.equal(
    verifyPaystackWebhookSignature(
      rawBody,
      headers,
      { webhookSecret },
      timestamp,
    ),
    true,
  );
});

test("accepts a matching key during overlapping webhook-secret rotation", () => {
  const oldDigest = createHmac("sha512", "old_webhook_secret")
    .update(`${timestamp}.`, "utf8")
    .update(rawBody)
    .digest("hex");
  const newDigest = createHmac("sha512", webhookSecret)
    .update(`${timestamp}.`, "utf8")
    .update(rawBody)
    .digest("hex");
  const headers = new Headers({
    "paystack-signature": `t=${timestamp},v1=whsec_old:${oldDigest},v1=whsec_new:${newDigest}`,
  });

  assert.equal(
    verifyPaystackWebhookSignature(
      rawBody,
      headers,
      { webhookSecret },
      timestamp,
    ),
    true,
  );
});

test("rejects stale timestamps and tampered bodies", () => {
  const staleHeaders = new Headers({
    "paystack-signature": timestampedHeader(
      rawBody,
      webhookSecret,
      timestamp - 301,
    ),
  });
  const validHeaders = new Headers({
    "paystack-signature": timestampedHeader(rawBody, webhookSecret),
  });

  assert.equal(
    verifyPaystackWebhookSignature(
      rawBody,
      staleHeaders,
      { webhookSecret },
      timestamp,
    ),
    false,
  );
  assert.equal(
    verifyPaystackWebhookSignature(
      Buffer.from(`${rawBody.toString()} `),
      validHeaders,
      { webhookSecret },
      timestamp,
    ),
    false,
  );
});

test("accepts the legacy Paystack signature using the API secret", () => {
  const digest = createHmac("sha512", secretKey).update(rawBody).digest("hex");
  const headers = new Headers({ "x-paystack-signature": digest });

  assert.equal(
    verifyPaystackWebhookSignature(rawBody, headers, { secretKey }, timestamp),
    true,
  );
});
