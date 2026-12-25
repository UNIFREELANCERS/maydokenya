CREATE TYPE "ReturnStatus" AS ENUM ('REQUESTED','UNDER_REVIEW','APPROVED','REJECTED','AWAITING_RETURN','RECEIVED','INSPECTED','REFUND_PENDING','COMPLETED');
CREATE TYPE "ReturnItemCondition" AS ENUM ('RESALABLE','DAMAGED','UNKNOWN');
CREATE TYPE "CampaignStatus" AS ENUM ('DRAFT','ACTIVE','PAUSED','ENDED');

ALTER TYPE "OrderStatus" ADD VALUE IF NOT EXISTS 'PENDING';
ALTER TYPE "OrderStatus" ADD VALUE IF NOT EXISTS 'AWAITING_PAYMENT';
ALTER TYPE "OrderStatus" ADD VALUE IF NOT EXISTS 'PAYMENT_VERIFICATION';
ALTER TYPE "OrderStatus" ADD VALUE IF NOT EXISTS 'PACKED';
ALTER TYPE "OrderStatus" ADD VALUE IF NOT EXISTS 'READY_FOR_DISPATCH';
ALTER TYPE "OrderStatus" ADD VALUE IF NOT EXISTS 'DISPATCHED';
ALTER TYPE "OrderStatus" ADD VALUE IF NOT EXISTS 'OUT_FOR_DELIVERY';
ALTER TYPE "OrderStatus" ADD VALUE IF NOT EXISTS 'DELIVERED';
ALTER TYPE "OrderStatus" ADD VALUE IF NOT EXISTS 'FAILED_DELIVERY';
ALTER TYPE "OrderStatus" ADD VALUE IF NOT EXISTS 'RETURN_REQUESTED';
ALTER TYPE "OrderStatus" ADD VALUE IF NOT EXISTS 'RETURNED';

ALTER TYPE "DeliveryStatus" ADD VALUE IF NOT EXISTS 'AWAITING_DISPATCH';
ALTER TYPE "DeliveryStatus" ADD VALUE IF NOT EXISTS 'ASSIGNED';
ALTER TYPE "DeliveryStatus" ADD VALUE IF NOT EXISTS 'PICKED_UP';
ALTER TYPE "DeliveryStatus" ADD VALUE IF NOT EXISTS 'OUT_FOR_DELIVERY';

ALTER TABLE "Order"
  ADD COLUMN "cancellationReason" TEXT,
  ADD COLUMN "assignedStaffId" TEXT;

ALTER TABLE "Order"
  ADD CONSTRAINT "Order_assignedStaffId_fkey"
  FOREIGN KEY ("assignedStaffId") REFERENCES "User"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "Delivery"
  ADD COLUMN "assignedStaffId" TEXT,
  ADD COLUMN "proofUrl" TEXT,
  ADD COLUMN "proofNote" TEXT,
  ADD COLUMN "codAmount" DECIMAL(14,2),
  ADD COLUMN "codCollected" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "codCollectedAt" TIMESTAMPTZ(6);

ALTER TABLE "Delivery"
  ADD CONSTRAINT "Delivery_assignedStaffId_fkey"
  FOREIGN KEY ("assignedStaffId") REFERENCES "User"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "DeliveryAttempt" (
  "id" TEXT NOT NULL,
  "deliveryId" TEXT NOT NULL,
  "actorUserId" TEXT,
  "status" "DeliveryStatus" NOT NULL,
  "reason" TEXT,
  "proofUrl" TEXT,
  "notes" TEXT,
  "attemptedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "DeliveryAttempt_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "DeliveryAttempt_deliveryId_attemptedAt_idx" ON "DeliveryAttempt"("deliveryId","attemptedAt");
CREATE INDEX "DeliveryAttempt_actorUserId_attemptedAt_idx" ON "DeliveryAttempt"("actorUserId","attemptedAt");
ALTER TABLE "DeliveryAttempt"
  ADD CONSTRAINT "DeliveryAttempt_deliveryId_fkey"
  FOREIGN KEY ("deliveryId") REFERENCES "Delivery"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT "DeliveryAttempt_actorUserId_fkey"
  FOREIGN KEY ("actorUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "ReturnRequest" (
  "id" TEXT NOT NULL,
  "reference" TEXT NOT NULL,
  "orderId" TEXT NOT NULL,
  "customerId" TEXT,
  "status" "ReturnStatus" NOT NULL DEFAULT 'REQUESTED',
  "reason" TEXT NOT NULL,
  "resolutionNote" TEXT,
  "requestedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "completedAt" TIMESTAMPTZ(6),
  "updatedAt" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "ReturnRequest_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "ReturnRequest_reference_key" ON "ReturnRequest"("reference");
CREATE INDEX "ReturnRequest_orderId_requestedAt_idx" ON "ReturnRequest"("orderId","requestedAt");
CREATE INDEX "ReturnRequest_status_requestedAt_idx" ON "ReturnRequest"("status","requestedAt");
CREATE INDEX "ReturnRequest_customerId_requestedAt_idx" ON "ReturnRequest"("customerId","requestedAt");
ALTER TABLE "ReturnRequest"
  ADD CONSTRAINT "ReturnRequest_orderId_fkey"
  FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "ReturnRequest_customerId_fkey"
  FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "ReturnItem" (
  "id" TEXT NOT NULL,
  "returnRequestId" TEXT NOT NULL,
  "orderItemId" TEXT NOT NULL,
  "quantity" INTEGER NOT NULL,
  "condition" "ReturnItemCondition" NOT NULL DEFAULT 'UNKNOWN',
  "inspectionNote" TEXT,
  CONSTRAINT "ReturnItem_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ReturnItem_returnRequestId_idx" ON "ReturnItem"("returnRequestId");
CREATE INDEX "ReturnItem_orderItemId_idx" ON "ReturnItem"("orderItemId");
ALTER TABLE "ReturnItem"
  ADD CONSTRAINT "ReturnItem_returnRequestId_fkey"
  FOREIGN KEY ("returnRequestId") REFERENCES "ReturnRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT "ReturnItem_orderItemId_fkey"
  FOREIGN KEY ("orderItemId") REFERENCES "OrderItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "Campaign" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "status" "CampaignStatus" NOT NULL DEFAULT 'DRAFT',
  "channel" TEXT NOT NULL,
  "audience" TEXT,
  "subject" TEXT,
  "content" TEXT,
  "startsAt" TIMESTAMPTZ(6),
  "endsAt" TIMESTAMPTZ(6),
  "sentCount" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "Campaign_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Campaign_status_startsAt_idx" ON "Campaign"("status","startsAt");
CREATE INDEX "Campaign_channel_status_idx" ON "Campaign"("channel","status");
