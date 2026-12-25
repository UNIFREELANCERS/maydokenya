-- Add support and repair operations
CREATE TYPE "SupportTicketStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'WAITING_CUSTOMER', 'RESOLVED', 'CLOSED');
CREATE TYPE "RepairRequestStatus" AS ENUM ('RECEIVED', 'ASSESSING', 'APPROVED', 'IN_PROGRESS', 'READY', 'COLLECTED', 'CANCELLED');
CREATE TYPE "RepairPriority" AS ENUM ('NORMAL', 'URGENT');

ALTER TABLE "StaffProfile"
  ADD COLUMN "jobTitle" TEXT,
  ADD COLUMN "department" TEXT;

CREATE TABLE "SupportTicket" (
  "id" TEXT NOT NULL,
  "reference" TEXT NOT NULL,
  "customerId" TEXT,
  "subject" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "status" "SupportTicketStatus" NOT NULL DEFAULT 'OPEN',
  "priority" "RepairPriority" NOT NULL DEFAULT 'NORMAL',
  "customerEmail" TEXT,
  "customerName" TEXT,
  "customerPhone" TEXT,
  "assignedUserId" TEXT,
  "resolvedAt" TIMESTAMPTZ(6),
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "SupportTicket_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "SupportTicket_reference_key" ON "SupportTicket"("reference");
CREATE INDEX "SupportTicket_status_createdAt_idx" ON "SupportTicket"("status", "createdAt");
CREATE INDEX "SupportTicket_category_createdAt_idx" ON "SupportTicket"("category", "createdAt");
CREATE INDEX "SupportTicket_customerId_createdAt_idx" ON "SupportTicket"("customerId", "createdAt");
CREATE INDEX "SupportTicket_assignedUserId_status_idx" ON "SupportTicket"("assignedUserId", "status");

CREATE TABLE "SupportTicketNote" (
  "id" TEXT NOT NULL,
  "ticketId" TEXT NOT NULL,
  "authorId" TEXT,
  "body" TEXT NOT NULL,
  "isInternal" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SupportTicketNote_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "SupportTicketNote_ticketId_createdAt_idx" ON "SupportTicketNote"("ticketId", "createdAt");
ALTER TABLE "SupportTicketNote"
  ADD CONSTRAINT "SupportTicketNote_ticketId_fkey"
  FOREIGN KEY ("ticketId") REFERENCES "SupportTicket"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "RepairRequest" (
  "id" TEXT NOT NULL,
  "reference" TEXT NOT NULL,
  "customerId" TEXT,
  "customerName" TEXT NOT NULL,
  "customerEmail" TEXT,
  "customerPhone" TEXT NOT NULL,
  "deviceType" TEXT NOT NULL,
  "brand" TEXT,
  "model" TEXT,
  "issueDescription" TEXT NOT NULL,
  "status" "RepairRequestStatus" NOT NULL DEFAULT 'RECEIVED',
  "priority" "RepairPriority" NOT NULL DEFAULT 'NORMAL',
  "assignedUserId" TEXT,
  "estimateAmount" DECIMAL(14,2),
  "internalNotes" TEXT,
  "receivedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "resolvedAt" TIMESTAMPTZ(6),
  "updatedAt" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "RepairRequest_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "RepairRequest_reference_key" ON "RepairRequest"("reference");
CREATE INDEX "RepairRequest_status_receivedAt_idx" ON "RepairRequest"("status", "receivedAt");
CREATE INDEX "RepairRequest_customerId_receivedAt_idx" ON "RepairRequest"("customerId", "receivedAt");
CREATE INDEX "RepairRequest_assignedUserId_status_idx" ON "RepairRequest"("assignedUserId", "status");
